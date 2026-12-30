-- What customers send from the website: contact messages and appointment requests (Admin -> Inbox),
-- and newsletter sign-ups (Admin -> Newsletter).
CREATE TABLE inquiries (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kind VARCHAR(20) NOT NULL,
    name VARCHAR(160) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(40),
    topic VARCHAR(80),
    message VARCHAR(4000),
    meeting_type VARCHAR(20),
    preferred_date DATE,
    preferred_time VARCHAR(20),
    time_zone VARCHAR(60),
    status VARCHAR(20) NOT NULL DEFAULT 'new',
    notes VARCHAR(4000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT chk_inquiries_kind CHECK (kind IN ('message', 'appointment')),
    CONSTRAINT chk_inquiries_status CHECK (status IN ('new', 'replied', 'closed'))
);
CREATE INDEX idx_inquiries_created ON inquiries (created_at DESC);
CREATE INDEX idx_inquiries_email ON inquiries (email, created_at);

CREATE TABLE newsletter_subscribers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(254) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT newsletter_subscribers_email_key UNIQUE (email)
);
