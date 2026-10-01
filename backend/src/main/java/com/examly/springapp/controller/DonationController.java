package com.examly.springapp.controller;

import com.examly.springapp.model.Donation;
import com.examly.springapp.service.DonationService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/campaigns/{campaignId}/donations")
public class DonationController {

    @Autowired
    private DonationService donationService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Donation makeDonation(
            @PathVariable Long campaignId,
            @Valid @RequestBody Donation donation) {
        return donationService.makeDonation(campaignId, donation);
    }

    @GetMapping
    public List<Donation> getDonationsForCampaign(@PathVariable Long campaignId) {
        return donationService.getDonationsForCampaign(campaignId);
    }
}
