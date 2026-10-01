package com.examly.springapp.service;

import com.examly.springapp.model.Campaign;
import com.examly.springapp.model.CampaignStatus;
import com.examly.springapp.model.Donation;
import com.examly.springapp.repository.CampaignRepository;
import com.examly.springapp.repository.DonationRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.ValidationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class DonationService {

    @Autowired
    private DonationRepository donationRepository;

    @Autowired
    private CampaignRepository campaignRepository;

    @Autowired
    private CampaignService campaignService;

    public Donation makeDonation(Long campaignId, Donation donation) {
        Campaign campaign = campaignRepository.findById(campaignId)
                .orElseThrow(() -> new EntityNotFoundException("Campaign not found with id: " + campaignId));

        if (campaignService != null) {
            campaignService.updateCampaignStatusIfNeeded(campaign);
        }

        if (campaign.getStatus() != CampaignStatus.ACTIVE) {
            throw new ValidationException("Campaign is not ACTIVE");
        }

        donation.setCampaign(campaign);
        donation.setDonatedAt(LocalDateTime.now());

        java.math.BigDecimal currentAmount = campaign.getCurrentAmount();
        if (currentAmount == null) {
            currentAmount = java.math.BigDecimal.ZERO;
        }

        java.math.BigDecimal remainingAmount = campaign.getGoalAmount().subtract(currentAmount);
        if (donation.getAmount().compareTo(remainingAmount) > 0) {
            throw new ValidationException("Donation amount cannot exceed the remaining goal of " + remainingAmount);
        }
        campaign.setCurrentAmount(currentAmount.add(donation.getAmount()));

        if (campaignService != null) {
            campaignService.updateCampaignStatusIfNeeded(campaign);
        }

        campaignRepository.save(campaign);
        return donationRepository.save(donation);
    }

    public List<Donation> getDonationsForCampaign(Long campaignId) {
        if (!campaignRepository.existsById(campaignId)) {
            throw new EntityNotFoundException("Campaign not found with id: " + campaignId);
        }
        return donationRepository.findByCampaignIdOrderByDonatedAtDesc(campaignId);
    }
}
