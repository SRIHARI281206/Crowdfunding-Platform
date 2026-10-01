package com.examly.springapp.service;

import com.examly.springapp.model.Campaign;
import com.examly.springapp.model.CampaignStatus;
import com.examly.springapp.repository.CampaignRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.ValidationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class CampaignService {

    @Autowired
    private CampaignRepository campaignRepository;

    public Campaign createCampaign(Campaign campaign) {
        if (campaign.getDeadline() == null || !campaign.getDeadline().isAfter(LocalDate.now())) {
            throw new ValidationException("Deadline must be a future date");
        }
        
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = auth != null && auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        
        if (auth != null && auth.isAuthenticated() && !auth.getPrincipal().equals("anonymousUser")) {
            campaign.setCreatorName(auth.getName());
        }
        
        campaign.setStatus(isAdmin ? CampaignStatus.ACTIVE : CampaignStatus.PENDING);
        
        if (campaign.getCurrentAmount() == null) {
            campaign.setCurrentAmount(java.math.BigDecimal.ZERO);
        }
        return campaignRepository.save(campaign);
    }

    public Campaign getCampaignById(Long id) {
        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Campaign not found with id: " + id));
        updateCampaignStatusIfNeeded(campaign);
        return campaign;
    }

    public List<Campaign> getAllCampaigns(String category, CampaignStatus status) {
        List<Campaign> campaigns;
        if (category != null && status != null) {
            campaigns = campaignRepository.findByCategoryAndStatus(category, status);
        } else if (category != null) {
            campaigns = campaignRepository.findByCategory(category);
        } else if (status != null) {
            campaigns = campaignRepository.findByStatus(status);
        } else {
            campaigns = campaignRepository.findAll();
        }
        
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = auth != null && auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        String currentUsername = (auth != null && auth.isAuthenticated() && !auth.getPrincipal().equals("anonymousUser")) ? auth.getName() : null;

        campaigns.forEach(this::updateCampaignStatusIfNeeded);
        
        return campaigns.stream().filter(c -> {
            if (isAdmin) return true;
            if (c.getStatus() == CampaignStatus.PENDING || c.getStatus() == CampaignStatus.REJECTED || c.getStatus() == CampaignStatus.CANCELLED) {
                return currentUsername != null && currentUsername.equals(c.getCreatorName());
            }
            return true;
        }).collect(java.util.stream.Collectors.toList());
    }

    public void updateCampaignStatusIfNeeded(Campaign campaign) {
        CampaignStatus originalStatus = campaign.getStatus();
        if (originalStatus == CampaignStatus.PENDING || originalStatus == CampaignStatus.REJECTED) {
            return; // Wait for admin action
        }
        
        if (campaign.getCurrentAmount() != null && campaign.getGoalAmount() != null 
                && campaign.getCurrentAmount().compareTo(campaign.getGoalAmount()) >= 0) {
            campaign.setStatus(CampaignStatus.COMPLETED);
        } else if (campaign.getDeadline() != null && campaign.getDeadline().isBefore(LocalDate.now())) {
            campaign.setStatus(CampaignStatus.EXPIRED);
        } else {
            campaign.setStatus(CampaignStatus.ACTIVE);
        }
        if (originalStatus != campaign.getStatus()) {
            campaignRepository.save(campaign);
        }
    }

    public Campaign updateCampaign(Long id, Campaign campaignDetails) {
        Campaign campaign = getCampaignById(id);
        campaign.setTitle(campaignDetails.getTitle());
        campaign.setDescription(campaignDetails.getDescription());
        campaign.setGoalAmount(campaignDetails.getGoalAmount());
        campaign.setDeadline(campaignDetails.getDeadline());
        campaign.setCategory(campaignDetails.getCategory());
        // Do not update currentAmount, status or creatorName to prevent tampering
        return campaignRepository.save(campaign);
    }

    public void deleteCampaign(Long id) {
        if (!campaignRepository.existsById(id)) {
            throw new EntityNotFoundException("Campaign not found with id: " + id);
        }
        campaignRepository.deleteById(id);
    }

    public Campaign approveCampaign(Long id) {
        Campaign campaign = getCampaignById(id);
        campaign.setStatus(CampaignStatus.ACTIVE);
        campaign.setAdminFeedback(null);
        return campaignRepository.save(campaign);
    }

    public Campaign rejectCampaign(Long id, String reason) {
        Campaign campaign = getCampaignById(id);
        campaign.setStatus(CampaignStatus.REJECTED);
        campaign.setAdminFeedback(reason);
        return campaignRepository.save(campaign);
    }

    public Campaign cancelCampaign(Long id) {
        Campaign campaign = getCampaignById(id);
        String currentUsername = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        if (!currentUsername.equals(campaign.getCreatorName())) {
            throw new org.springframework.security.access.AccessDeniedException("Only the creator can cancel this campaign request");
        }
        if (campaign.getStatus() != CampaignStatus.PENDING) {
            throw new ValidationException("Only PENDING campaigns can be cancelled");
        }
        campaign.setStatus(CampaignStatus.CANCELLED);
        return campaignRepository.save(campaign);
    }
}
