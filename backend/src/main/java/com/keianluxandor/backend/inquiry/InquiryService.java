package com.keianluxandor.backend.inquiry;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import javax.sql.DataSource;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.keianluxandor.backend.inquiry.InquiryForms.AppointmentRequest;
import com.keianluxandor.backend.inquiry.InquiryForms.ContactRequest;
import com.keianluxandor.backend.inquiry.InquiryForms.NewsletterRequest;

/**
 * Contact messages, appointment requests and newsletter sign-ups (V016).
 * Nothing is emailed yet: staff read them in Admin -> Inbox. When an email service is connected,
 * the alert to staff belongs in {@link #save}.
 */
@Service
@Transactional
public class InquiryService {

    private static final Logger LOG = LoggerFactory.getLogger(InquiryService.class);

    static final Set<String> STATUSES = Set.of("new", "replied", "closed");

    /** Limits against robots: one address, and everybody together (so a flood can't fill the database). */
    private static final int PER_EMAIL_PER_HOUR = 5;
    private static final int ALL_PER_HOUR = 200;
    private static final int NEWSLETTER_PER_HOUR = 500;

    public record Inquiry(Long id, String kind, String name, String email, String phone, String topic, String message, String meetingType,
            LocalDate preferredDate, String preferredTime, String timeZone, String status, String notes, Instant createdAt) {
    }

    public record Subscriber(Long id, String email, Instant createdAt) {
    }

    private static final String COLUMNS = "id, kind, name, email, phone, topic, message, meeting_type, preferred_date, preferred_time, "
            + "time_zone, status, notes, created_at";

    private final JdbcClient db;

    public InquiryService(DataSource dataSource) {
        this.db = JdbcClient.create(dataSource);
    }

    // ---------- website ----------

    public void contact(ContactRequest r) {
        if (isRobot(r.website())) {
            return;
        }
        save("message", r.name(), r.email(), r.phone(), r.topic(), r.message(), null, null, null, null);
    }

    public void appointment(AppointmentRequest r) {
        if (isRobot(r.website())) {
            return;
        }
        if ("Phone call".equals(r.meetingType()) && blank(r.phone()) == null) {
            throw bad("Enter your phone number so we can call you.");
        }
        LocalDate date = r.preferredDate();
        LocalDate today = LocalDate.now();
        // One day of slack: it can still be yesterday or already tomorrow where the customer is.
        if (date != null && (date.isBefore(today.minusDays(1)) || date.isAfter(today.plusYears(1)))) {
            throw bad("Choose a date from today up to one year ahead.");
        }
        save("appointment", r.firstName().trim() + " " + r.lastName().trim(), r.email(), r.phone(), null, r.comments(), r.meetingType(),
                date, r.preferredTime(), r.timeZone());
    }

    /** The answer is the same for a new and a known address, so nobody can test who is on the list. */
    public void subscribe(NewsletterRequest r) {
        if (isRobot(r.website())) {
            return;
        }
        if (count("SELECT count(*) FROM newsletter_subscribers WHERE created_at > now() - interval '1 hour'") >= NEWSLETTER_PER_HOUR) {
            throw busy();
        }
        db.sql("INSERT INTO newsletter_subscribers (email) VALUES (:email) ON CONFLICT (email) DO NOTHING")
                .param("email", email(r.email())).update();
    }

    private void save(String kind, String name, String email, String phone, String topic, String message, String meetingType,
            LocalDate date, String time, String timeZone) {
        String address = email(email);
        int fromThisAddress = db.sql("SELECT count(*) FROM inquiries WHERE email = :email AND created_at > now() - interval '1 hour'")
                .param("email", address).query(Integer.class).single();
        if (fromThisAddress >= PER_EMAIL_PER_HOUR) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "We already have several messages from you. We’ll reply soon. If you need to add something, please try again in an hour.");
        }
        if (count("SELECT count(*) FROM inquiries WHERE created_at > now() - interval '1 hour'") >= ALL_PER_HOUR) {
            LOG.warn("More than {} messages in one hour: new ones are refused. Probably robots.", ALL_PER_HOUR);
            throw busy();
        }
        db.sql("INSERT INTO inquiries (kind, name, email, phone, topic, message, meeting_type, preferred_date, preferred_time, time_zone) "
                + "VALUES (:kind, :name, :email, :phone, :topic, :message, :meetingType, :date, :time, :timeZone)")
                .param("kind", kind).param("name", name.trim()).param("email", address).param("phone", blank(phone))
                .param("topic", blank(topic)).param("message", blank(message)).param("meetingType", blank(meetingType))
                .param("date", date, java.sql.Types.DATE).param("time", blank(time)).param("timeZone", blank(timeZone))
                .update();
    }

    // ---------- admin ----------

    /** Newest first; the newest 1000 are enough for the inbox screen. */
    @Transactional(readOnly = true)
    public List<Inquiry> all() {
        return db.sql("SELECT " + COLUMNS + " FROM inquiries ORDER BY created_at DESC, id DESC LIMIT 1000").query(InquiryService::inquiry).list();
    }

    @Transactional(readOnly = true)
    public int countNew() {
        return count("SELECT count(*) FROM inquiries WHERE status = 'new'");
    }

    public Inquiry update(Long id, String status, String notes) {
        if (status != null && !STATUSES.contains(status)) {
            throw bad("Status must be new, replied or closed.");
        }
        if (notes != null && notes.length() > 4000) {
            throw bad("The note is too long (at most 4000 characters).");
        }
        db.sql("UPDATE inquiries SET status = COALESCE(CAST(:status AS varchar), status), "
                + "notes = CASE WHEN :setNotes THEN CAST(:notes AS varchar) ELSE notes END, updated_at = now() WHERE id = :id")
                .param("status", status).param("setNotes", notes != null).param("notes", blank(notes)).param("id", id).update();
        return db.sql("SELECT " + COLUMNS + " FROM inquiries WHERE id = :id").param("id", id).query(InquiryService::inquiry).optional()
                .orElseThrow(() -> notFound("Message not found."));
    }

    public void delete(Long id) {
        if (db.sql("DELETE FROM inquiries WHERE id = :id").param("id", id).update() == 0) {
            throw notFound("Message not found.");
        }
    }

    @Transactional(readOnly = true)
    public List<Subscriber> subscribers() {
        return db.sql("SELECT id, email, created_at FROM newsletter_subscribers ORDER BY created_at DESC, id DESC")
                .query((rs, n) -> new Subscriber(rs.getLong("id"), rs.getString("email"), rs.getTimestamp("created_at").toInstant())).list();
    }

    public void unsubscribe(Long id) {
        if (db.sql("DELETE FROM newsletter_subscribers WHERE id = :id").param("id", id).update() == 0) {
            throw notFound("Address not found.");
        }
    }

    // ---------- helpers ----------

    private static Inquiry inquiry(java.sql.ResultSet rs, int row) throws java.sql.SQLException {
        return new Inquiry(rs.getLong("id"), rs.getString("kind"), rs.getString("name"), rs.getString("email"), rs.getString("phone"),
                rs.getString("topic"), rs.getString("message"), rs.getString("meeting_type"), rs.getObject("preferred_date", LocalDate.class),
                rs.getString("preferred_time"), rs.getString("time_zone"), rs.getString("status"), rs.getString("notes"),
                rs.getTimestamp("created_at").toInstant());
    }

    private int count(String sql) {
        return db.sql(sql).query(Integer.class).single();
    }

    private static boolean isRobot(String hiddenField) {
        return hiddenField != null && !hiddenField.isBlank();
    }

    private static String email(String value) {
        return value.trim().toLowerCase(Locale.ROOT);
    }

    private static String blank(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private static ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }

    private static ResponseStatusException busy() {
        return new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "We’re receiving a lot of messages right now. Please try again later, or email or call us.");
    }
}
