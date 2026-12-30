package com.keianluxandor.backend.inquiry;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.keianluxandor.backend.inquiry.InquiryForms.AppointmentRequest;
import com.keianluxandor.backend.inquiry.InquiryForms.ContactRequest;
import com.keianluxandor.backend.inquiry.InquiryForms.NewsletterRequest;

import jakarta.validation.Valid;

/** The website's forms (open to everyone). Each answers 202 with no content when the form was received. */
@RestController
@RequestMapping("/api/forms")
public class InquiryController {

    private final InquiryService service;

    public InquiryController(InquiryService service) {
        this.service = service;
    }

    @PostMapping("/contact")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void contact(@Valid @RequestBody ContactRequest request) {
        service.contact(request);
    }

    @PostMapping("/appointment")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void appointment(@Valid @RequestBody AppointmentRequest request) {
        service.appointment(request);
    }

    @PostMapping("/newsletter")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void newsletter(@Valid @RequestBody NewsletterRequest request) {
        service.subscribe(request);
    }
}
