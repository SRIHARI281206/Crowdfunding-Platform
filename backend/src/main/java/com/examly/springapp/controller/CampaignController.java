package com.examly.springapp.controller;

import com.examly.springapp.model.Campaign;
import com.examly.springapp.model.CampaignStatus;
import com.examly.springapp.service.CampaignService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/campaigns")
public class CampaignController {

    @Autowired
    private CampaignService campaignService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Campaign createCampaign(@Valid @RequestBody Campaign campaign) {
        return campaignService.createCampaign(campaign);
    }

    @GetMapping
    public List<Campaign> getAllCampaigns(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) CampaignStatus status) {
        return campaignService.getAllCampaigns(category, status);
    }

    @GetMapping("/{id}")
    public Campaign getCampaignById(@PathVariable Long id) {
        return campaignService.getCampaignById(id);
    }

    @PutMapping("/{id}")
    public Campaign updateCampaign(@PathVariable Long id, @Valid @RequestBody Campaign campaign) {
        return campaignService.updateCampaign(id, campaign);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCampaign(@PathVariable Long id) {
        campaignService.deleteCampaign(id);
    }

    @PatchMapping("/{id}/approve")
    public Campaign approveCampaign(@PathVariable Long id) {
        return campaignService.approveCampaign(id);
    }

    @PatchMapping("/{id}/reject")
    public Campaign rejectCampaign(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        return campaignService.rejectCampaign(id, body.get("reason"));
    }

    @PatchMapping("/{id}/cancel")
    public Campaign cancelCampaign(@PathVariable Long id) {
        return campaignService.cancelCampaign(id);
    }
}
