package com.timefarewell.service;

import com.timefarewell.dto.AdminAssessmentOverviewResponse;
import com.timefarewell.dto.AssessmentSubmitRequest;
import com.timefarewell.dto.AssessmentSupportResponse;

public interface PsychAssessmentService {

    AssessmentSupportResponse submit(long userId, AssessmentSubmitRequest request);

    AssessmentSupportResponse defaultSupportResources();

    AdminAssessmentOverviewResponse listForAdmin(long adminUserId, String scaleCode, String riskLevel);

    byte[] exportCsvForAdmin(long adminUserId, String scaleCode);
}
