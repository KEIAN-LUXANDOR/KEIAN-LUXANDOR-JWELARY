package com.keianluxandor.backend.admin.inquiry;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.keianluxandor.backend.inquiry.InquiryService;

/** Admin -> Inbox and Admin -> Newsletter. Signed-in admins only (SecurityConfig: /api/admin/**). */
@RestController
@RequestMapping("/api/admin")
public class AdminInquiryController {

    /** status: new | replied | closed. A field left out stays as it is. */
    public record UpdateRequest(String status, String notes) {
    }

    private final InquiryService service;

    public AdminInquiryController(InquiryService service) {
        this.service = service;
    }

    @GetMapping("/inquiries")
    public List<InquiryService.Inquiry> list() {
        return service.all();
    }

    /** { "count": 3 }: the number beside "Inbox" in the admin menu. */
    @GetMapping("/inquiries/new-count")
    public Map<String, Integer> newCount() {
        return Map.of("count", service.countNew());
    }

    @PutMapping("/inquiries/{id}")
    public InquiryService.Inquiry update(@PathVariable Long id, @RequestBody UpdateRequest request) {
        return service.update(id, request.status(), request.notes());
    }

    @DeleteMapping("/inquiries/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    @GetMapping("/newsletter")
    public List<InquiryService.Subscriber> subscribers() {
        return service.subscribers();
    }

    @DeleteMapping("/newsletter/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unsubscribe(@PathVariable Long id) {
        service.unsubscribe(id);
    }
}
