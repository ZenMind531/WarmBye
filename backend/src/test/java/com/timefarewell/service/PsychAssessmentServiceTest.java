package com.timefarewell.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.timefarewell.common.BizException;
import com.timefarewell.dto.AdminAssessmentOverviewResponse;
import com.timefarewell.dto.AssessmentSubmitRequest;
import com.timefarewell.dto.AssessmentSupportResponse;
import com.timefarewell.entity.PsychAssessment;
import com.timefarewell.entity.User;
import com.timefarewell.mapper.PsychAssessmentMapper;
import com.timefarewell.mapper.UserMapper;
import com.timefarewell.service.impl.PsychAssessmentServiceImpl;
import com.timefarewell.support.MybatisPlusTestHelper;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PsychAssessmentServiceTest {

    @Mock
    private PsychAssessmentMapper assessmentMapper;

    @Mock
    private UserMapper userMapper;

    private AdminAuthService adminAuthService;
    private PsychAssessmentServiceImpl service;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeAll
    static void initLambda() {
        MybatisPlusTestHelper.initEntityLambdaCache();
    }

    @BeforeEach
    void setUp() {
        adminAuthService = new AdminAuthService(userMapper, "13272234156,13900000000");
        service = new PsychAssessmentServiceImpl(assessmentMapper, userMapper, adminAuthService, objectMapper);
    }

    @Test
    void sasSubmissionStoresScoresInBackendWhileUserResponseContainsOnlyGuidanceAndHelplines() throws Exception {
        // 构造较高焦虑负荷的 20 题作答：正向题选 4，反向题(5,9,13,17,19)选 1 -> 每题计 4 分，粗分 80，标准分 100
        List<Integer> answers = List.of(
                4, 4, 4, 4, 1,
                4, 4, 4, 1, 4,
                4, 4, 1, 4, 4,
                4, 1, 4, 1, 4
        );
        AssessmentSubmitRequest req = new AssessmentSubmitRequest();
        req.setScaleCode("SAS");
        req.setStage("pre");
        req.setAnswers(answers);

        AssessmentSupportResponse userResponse = service.submit(42L, req);

        // 1. 验证数据库确实保存了科研分数和结论供后台人员查看
        ArgumentCaptor<PsychAssessment> captor = ArgumentCaptor.forClass(PsychAssessment.class);
        verify(assessmentMapper).insert(captor.capture());
        PsychAssessment saved = captor.getValue();
        assertThat(saved.getRawScore()).isEqualTo(80);
        assertThat(saved.getStandardScore().intValue()).isEqualTo(100);
        assertThat(saved.getRiskLevel()).isEqualTo("high");
        assertThat(saved.getClinicalSummary()).contains("标准分100分");

        // 2. 验证返回给普通用户的 JSON 绝不包含分数、风险标签或评估结论
        String serializedJson = objectMapper.findAndRegisterModules().writeValueAsString(userResponse);
        assertThat(serializedJson).doesNotContain("rawScore", "standardScore", "clinicalSummary", "riskLevel", "标准分", "重度焦虑", "中度焦虑", "轻度焦虑");
        assertThat(userResponse.recommendPrioritySupport()).isTrue();
        assertThat(userResponse.helplines()).isNotEmpty();
        assertThat(userResponse.guidanceItems()).isNotEmpty();
    }

    @Test
    void scl90SubmissionComputesAllTenFactorsAccurately() {
        AssessmentSubmitRequest req = new AssessmentSubmitRequest();
        req.setScaleCode("SCL90");
        req.setStage("post");
        req.setAnswers(Collections.nCopies(90, 2)); // 90题全选 2 -> 总分 180，总均分 2.00，阳性项目数 90

        AssessmentSupportResponse userResponse = service.submit(42L, req);

        ArgumentCaptor<PsychAssessment> captor = ArgumentCaptor.forClass(PsychAssessment.class);
        verify(assessmentMapper).insert(captor.capture());
        PsychAssessment saved = captor.getValue();
        assertThat(saved.getRawScore()).isEqualTo(180);
        assertThat(saved.getStandardScore().toPlainString()).isEqualTo("2.00");
        assertThat(saved.getSubscaleJson()).contains("\"positiveCount\":90", "躯体化", "抑郁", "焦虑", "睡眠与饮食");
        assertThat(userResponse.helplines()).extracting(AssessmentSupportResponse.HelplineItem::displayPhone)
                .contains("400-161-9995", "12356");
    }

    @Test
    void regularUserCannotAccessAdminAssessmentRecordsOrCsvExport() {
        User regularUser = new User();
        regularUser.setId(88L);
        regularUser.setPhone("13800000000");
        regularUser.setRole("user");
        when(userMapper.selectById(88L)).thenReturn(regularUser);

        assertThatThrownBy(() -> service.listForAdmin(88L, null, null))
                .isInstanceOf(BizException.class)
                .satisfies(ex -> assertThat(((BizException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN));

        assertThatThrownBy(() -> service.exportCsvForAdmin(88L, null))
                .isInstanceOf(BizException.class)
                .satisfies(ex -> assertThat(((BizException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN));
    }

    @Test
    void adminResearcherCanViewConclusionsAndExportCsv() {
        User admin = new User();
        admin.setId(1L);
        admin.setNickname("课题组研究员");
        admin.setPhone("13900000000");
        admin.setRole("admin");

        User subject = new User();
        subject.setId(42L);
        subject.setNickname("受试家属A");
        subject.setPhone("13812345678");

        PsychAssessment record = new PsychAssessment();
        record.setId(501L);
        record.setUserId(42L);
        record.setScaleCode("SAS");
        record.setStage("pre");
        record.setRawScore(48);
        record.setStandardScore(java.math.BigDecimal.valueOf(60));
        record.setRiskLevel("moderate");
        record.setClinicalSummary("SAS粗分48，标准分60分：提示中度焦虑情绪负荷（仅供科研参考）");
        record.setAnswersJson("[3,2,3,2,2,3,2,3,2,3,2,2,2,2,3,2,2,3,2,3]");
        record.setSubscaleJson("{\"directItemsScore\":38,\"reverseItemsScore\":10}");

        when(userMapper.selectById(1L)).thenReturn(admin);
        when(assessmentMapper.selectList(any())).thenReturn(List.of(record));
        when(userMapper.selectBatchIds(any())).thenReturn(List.of(subject));

        AdminAssessmentOverviewResponse overview = service.listForAdmin(1L, "SAS", null);
        assertThat(overview.totalCount()).isEqualTo(1);
        assertThat(overview.highAttentionCount()).isEqualTo(1);
        assertThat(overview.records().getFirst().clinicalSummary()).contains("标准分60分");

        String csv = new String(service.exportCsvForAdmin(1L, "SAS"), StandardCharsets.UTF_8);
        assertThat(csv).contains("受试家属A", "SAS", "初次记录(前测)", "标准分60分");
    }
}
