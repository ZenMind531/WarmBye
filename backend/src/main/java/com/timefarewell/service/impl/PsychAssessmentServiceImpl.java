package com.timefarewell.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.timefarewell.common.BizException;
import com.timefarewell.dto.AdminAssessmentOverviewResponse;
import com.timefarewell.dto.AssessmentSubmitRequest;
import com.timefarewell.dto.AssessmentSupportResponse;
import com.timefarewell.entity.PsychAssessment;
import com.timefarewell.entity.User;
import com.timefarewell.mapper.PsychAssessmentMapper;
import com.timefarewell.mapper.UserMapper;
import com.timefarewell.service.AdminAuthService;
import com.timefarewell.service.PsychAssessmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PsychAssessmentServiceImpl implements PsychAssessmentService {

    /** Zung SAS 反向计分题号（1-indexed）：第 5、9、13、17、19 题 */
    private static final Set<Integer> SAS_REVERSE_ITEMS = Set.of(5, 9, 13, 17, 19);

    /** SCL-90 标准 10 因子对应题号（1-indexed） */
    private static final Map<String, int[]> SCL90_FACTORS = buildScl90Factors();

    private static final DateTimeFormatter CSV_TIME_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private final PsychAssessmentMapper assessmentMapper;
    private final UserMapper userMapper;
    private final AdminAuthService adminAuthService;
    private final ObjectMapper objectMapper;

    private static Map<String, int[]> buildScl90Factors() {
        Map<String, int[]> map = new LinkedHashMap<>();
        map.put("躯体化", new int[]{1, 4, 12, 27, 40, 42, 48, 49, 52, 53, 56, 58});
        map.put("强迫症状", new int[]{3, 9, 10, 28, 38, 45, 46, 51, 55, 65});
        map.put("人际关系敏感", new int[]{6, 21, 34, 36, 37, 41, 61, 69, 73});
        map.put("抑郁", new int[]{5, 14, 15, 20, 22, 26, 29, 30, 31, 32, 54, 71, 79});
        map.put("焦虑", new int[]{2, 17, 23, 33, 39, 57, 72, 78, 80, 86});
        map.put("敌对", new int[]{11, 24, 63, 67, 74, 81});
        map.put("恐怖", new int[]{13, 25, 47, 50, 70, 75, 82});
        map.put("偏执", new int[]{8, 18, 43, 68, 76, 83});
        map.put("精神病性", new int[]{7, 16, 35, 62, 77, 84, 85, 87, 88, 90});
        map.put("睡眠与饮食", new int[]{19, 44, 59, 60, 64, 66, 89});
        return Collections.unmodifiableMap(map);
    }

    @Override
    @Transactional
    public AssessmentSupportResponse submit(long userId, AssessmentSubmitRequest request) {
        if (request == null || request.getScaleCode() == null || request.getAnswers() == null) {
            throw BizException.badRequest("请完整填写问卷后再提交");
        }
        String scaleCode = request.getScaleCode().trim().toUpperCase();
        String stage = (request.getStage() == null || request.getStage().isBlank()) ? "routine" : request.getStage().trim();
        List<Integer> answers = request.getAnswers();

        PsychAssessment entity = switch (scaleCode) {
            case "SAS" -> evaluateSas(userId, stage, answers);
            case "SCL90" -> evaluateScl90(userId, stage, answers);
            default -> throw BizException.badRequest("不支持的问卷类型");
        };

        assessmentMapper.insert(entity);

        boolean prioritySupport = "moderate".equals(entity.getRiskLevel()) || "high".equals(entity.getRiskLevel());
        return buildUserSafeFeedback(prioritySupport, LocalDateTime.now());
    }

    @Override
    public AssessmentSupportResponse defaultSupportResources() {
        return buildUserSafeFeedback(false, null);
    }

    @Override
    public AdminAssessmentOverviewResponse listForAdmin(long adminUserId, String scaleCode, String riskLevel) {
        adminAuthService.requireAdmin(adminUserId);

        LambdaQueryWrapper<PsychAssessment> query = new LambdaQueryWrapper<PsychAssessment>()
                .orderByDesc(PsychAssessment::getCreatedAt)
                .orderByDesc(PsychAssessment::getId);
        if (scaleCode != null && !scaleCode.isBlank()) {
            query.eq(PsychAssessment::getScaleCode, scaleCode.trim().toUpperCase());
        }
        if (riskLevel != null && !riskLevel.isBlank()) {
            query.eq(PsychAssessment::getRiskLevel, riskLevel.trim().toLowerCase());
        }

        List<PsychAssessment> list = assessmentMapper.selectList(query);
        Map<Long, User> userMap = loadUserMap(list);

        long highAttention = list.stream()
                .filter(item -> "moderate".equals(item.getRiskLevel()) || "high".equals(item.getRiskLevel()))
                .count();

        List<PsychAssessment> sasItems = list.stream().filter(i -> "SAS".equals(i.getScaleCode())).toList();
        Double avgSas = sasItems.isEmpty() ? null : round2(sasItems.stream()
                .mapToDouble(i -> i.getStandardScore().doubleValue()).average().orElse(0));

        List<PsychAssessment> sclItems = list.stream().filter(i -> "SCL90".equals(i.getScaleCode())).toList();
        Double avgScl = sclItems.isEmpty() ? null : round2(sclItems.stream()
                .mapToDouble(i -> i.getStandardScore().doubleValue()).average().orElse(0));

        List<AdminAssessmentOverviewResponse.RecordItem> records = list.stream().map(item -> {
            User u = userMap.get(item.getUserId());
            return new AdminAssessmentOverviewResponse.RecordItem(
                    item.getId(),
                    item.getUserId(),
                    u != null ? u.getNickname() : ("用户#" + item.getUserId()),
                    u != null ? u.getPhone() : "",
                    item.getScaleCode(),
                    item.getStage(),
                    item.getRawScore(),
                    item.getStandardScore(),
                    parseMap(item.getSubscaleJson()),
                    item.getRiskLevel(),
                    item.getClinicalSummary(),
                    parseIntList(item.getAnswersJson()),
                    item.getCreatedAt()
            );
        }).toList();

        return new AdminAssessmentOverviewResponse(list.size(), highAttention, avgSas, avgScl, records);
    }

    @Override
    public byte[] exportCsvForAdmin(long adminUserId, String scaleCode) {
        AdminAssessmentOverviewResponse overview = listForAdmin(adminUserId, scaleCode, null);
        StringBuilder sb = new StringBuilder();
        // UTF-8 BOM，方便 Excel / SPSS 直接双击打开中文不乱码
        sb.append('\uFEFF');
        sb.append("记录ID,用户ID,用户昵称,手机号,量表类型,测评阶段,原始总分,标准分/总均分,风险关注分级,科研评估参考结论");
        for (String factor : SCL90_FACTORS.keySet()) {
            sb.append(",SCL90_").append(factor);
        }
        sb.append(",阳性项目数,提交时间\r\n");

        for (AdminAssessmentOverviewResponse.RecordItem r : overview.records()) {
            sb.append(r.id()).append(',')
                    .append(r.userId()).append(',')
                    .append(csvEscape(r.userNickname())).append(',')
                    .append(csvEscape(r.userPhone())).append(',')
                    .append(csvEscape(r.scaleCode())).append(',')
                    .append(csvEscape(stageLabel(r.stage()))).append(',')
                    .append(r.rawScore()).append(',')
                    .append(r.standardScore()).append(',')
                    .append(csvEscape(riskLabel(r.riskLevel()))).append(',')
                    .append(csvEscape(r.clinicalSummary()));

            Map<String, Object> factors = extractFactorsMap(r.subscales());
            for (String factor : SCL90_FACTORS.keySet()) {
                Object val = factors.get(factor);
                sb.append(',').append(val != null ? val : "");
            }
            Object posCount = r.subscales() != null ? r.subscales().get("positiveCount") : "";
            sb.append(',').append(posCount != null ? posCount : "");
            sb.append(',').append(r.createdAt() != null ? CSV_TIME_FMT.format(r.createdAt()) : "");
            sb.append("\r\n");
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    private PsychAssessment evaluateSas(long userId, String stage, List<Integer> answers) {
        if (answers.size() != 20) {
            throw BizException.badRequest("SAS 问卷共 20 道题，请全部作答后提交");
        }
        int rawScore = 0;
        int reverseSum = 0;
        int directSum = 0;
        for (int i = 0; i < 20; i++) {
            Integer ans = answers.get(i);
            if (ans == null || ans < 1 || ans > 4) {
                throw BizException.badRequest("第 " + (i + 1) + " 题选项无效（应为 1-4）");
            }
            int itemNo = i + 1;
            int scored = SAS_REVERSE_ITEMS.contains(itemNo) ? (5 - ans) : ans;
            if (SAS_REVERSE_ITEMS.contains(itemNo)) {
                reverseSum += scored;
            } else {
                directSum += scored;
            }
            rawScore += scored;
        }
        int standardScore = (int) Math.floor(rawScore * 1.25);
        String riskLevel;
        String summary;
        if (standardScore < 50) {
            riskLevel = "normal";
            summary = String.format("SAS粗分%d，标准分%d分：处于中国常模参考正常区间（<50分），未见明显焦虑症状（仅供课题组科研参考）", rawScore, standardScore);
        } else if (standardScore <= 59) {
            riskLevel = "mild";
            summary = String.format("SAS粗分%d，标准分%d分：提示轻度焦虑情绪反应（50-59分，仅供课题组科研参考）", rawScore, standardScore);
        } else if (standardScore <= 69) {
            riskLevel = "moderate";
            summary = String.format("SAS粗分%d，标准分%d分：提示中度焦虑情绪负荷（60-69分，建议课题组随访关注，仅供科研参考）", rawScore, standardScore);
        } else {
            riskLevel = "high";
            summary = String.format("SAS粗分%d，标准分%d分：提示重度焦虑情绪负荷（≥70分，高关注预警，建议关注专业支持需求，仅供科研参考）", rawScore, standardScore);
        }

        Map<String, Object> detail = new LinkedHashMap<>();
        detail.put("directItemsScore", directSum);
        detail.put("reverseItemsScore", reverseSum);
        detail.put("cutoffStandard", 50);

        PsychAssessment entity = new PsychAssessment();
        entity.setUserId(userId);
        entity.setScaleCode("SAS");
        entity.setStage(stage);
        entity.setAnswersJson(toJson(answers));
        entity.setRawScore(rawScore);
        entity.setStandardScore(BigDecimal.valueOf(standardScore));
        entity.setSubscaleJson(toJson(detail));
        entity.setRiskLevel(riskLevel);
        entity.setClinicalSummary(summary);
        return entity;
    }

    private PsychAssessment evaluateScl90(long userId, String stage, List<Integer> answers) {
        if (answers.size() != 90) {
            throw BizException.badRequest("SCL-90 问卷共 90 道题，请全部作答后提交");
        }
        int totalScore = 0;
        int positiveCount = 0;
        for (int i = 0; i < 90; i++) {
            Integer ans = answers.get(i);
            if (ans == null || ans < 1 || ans > 5) {
                throw BizException.badRequest("第 " + (i + 1) + " 题选项无效（应为 1-5）");
            }
            totalScore += ans;
            if (ans >= 2) {
                positiveCount++;
            }
        }
        int negativeCount = 90 - positiveCount;
        BigDecimal totalMean = BigDecimal.valueOf(totalScore)
                .divide(BigDecimal.valueOf(90), 2, RoundingMode.HALF_UP);
        double positiveMean = positiveCount == 0
                ? 0.0
                : round2((double) (totalScore - negativeCount) / positiveCount);

        Map<String, Double> factorMeans = new LinkedHashMap<>();
        List<String> elevatedFactors = new ArrayList<>();
        double maxFactorMean = 0.0;
        for (Map.Entry<String, int[]> entry : SCL90_FACTORS.entrySet()) {
            int sum = 0;
            for (int itemNo : entry.getValue()) {
                sum += answers.get(itemNo - 1);
            }
            double mean = round2((double) sum / entry.getValue().length);
            factorMeans.put(entry.getKey(), mean);
            if (mean >= 2.0) {
                elevatedFactors.add(entry.getKey() + "(" + mean + ")");
            }
            if (mean > maxFactorMean) {
                maxFactorMean = mean;
            }
        }

        boolean positiveScreen = totalScore > 160 || positiveCount > 43 || maxFactorMean >= 2.0;
        String riskLevel;
        if (!positiveScreen) {
            riskLevel = "normal";
        } else if (maxFactorMean >= 3.5 || totalScore >= 270) {
            riskLevel = "high";
        } else if (maxFactorMean >= 2.5 || totalScore >= 200) {
            riskLevel = "moderate";
        } else {
            riskLevel = "mild";
        }

        String elevatedDesc = elevatedFactors.isEmpty() ? "各因子均分均<2.0" : ("因子≥2.0项：" + String.join("、", elevatedFactors));
        String summary = String.format(
                "SCL-90总分%d，总均分%s，阳性项目数%d（阳性症状均分%.2f）；%s。%s（仅供课题组科研参考）",
                totalScore,
                totalMean.toPlainString(),
                positiveCount,
                positiveMean,
                elevatedDesc,
                positiveScreen ? "按中国常模筛查标准提示需关注情绪与身心负荷" : "按中国常模筛查标准未达阳性阈值"
        );

        Map<String, Object> detail = new LinkedHashMap<>();
        detail.put("positiveCount", positiveCount);
        detail.put("negativeCount", negativeCount);
        detail.put("positiveSymptomMean", positiveMean);
        detail.put("factors", factorMeans);

        PsychAssessment entity = new PsychAssessment();
        entity.setUserId(userId);
        entity.setScaleCode("SCL90");
        entity.setStage(stage);
        entity.setAnswersJson(toJson(answers));
        entity.setRawScore(totalScore);
        entity.setStandardScore(totalMean);
        entity.setSubscaleJson(toJson(detail));
        entity.setRiskLevel(riskLevel);
        entity.setClinicalSummary(summary.length() > 500 ? summary.substring(0, 500) : summary);
        return entity;
    }

    private AssessmentSupportResponse buildUserSafeFeedback(boolean prioritySupport, LocalDateTime submittedAt) {
        String title = "感谢你愿意停下来，照看此刻的自己。";
        String comfort = prioritySupport
                ? "你的记录已妥善保存。这段时间如果感到疲惫、紧绷或心里有些沉重，都不必勉强自己独自承受。你可以先从一次缓慢的深呼吸开始，也随时可以拨打下方的 24 小时专业心理支持热线，让专业人员陪你说说话。"
                : "你的记录已妥善保存。想念与情绪的起伏都是自然的过程，没有所谓“应该恢复”的标准进度。请按自己的节奏慢慢生活，需要倾诉时，下方的日常调适指引与专业陪伴热线一直都在。";

        List<AssessmentSupportResponse.GuidanceItem> guidance = List.of(
                new AssessmentSupportResponse.GuidanceItem(
                        "身体着陆",
                        "4-7-8 缓慢呼吸练习",
                        "当思绪翻涌或胸口发紧时，试着用鼻腔吸气 4 秒、屏息感受双脚踩稳地面 7 秒、再缓缓呼气 8 秒，重复 3 至 4 轮，帮助神经系统慢慢松弛下来。"
                ),
                new AssessmentSupportResponse.GuidanceItem(
                        "温和叙事",
                        "允许情绪分批安放",
                        "不必强迫自己一次把所有回忆整理完。可以在记忆墙或胶囊里只写下一件温暖的小事，合上页面后去喝一杯温水、晒一会儿太阳。"
                ),
                new AssessmentSupportResponse.GuidanceItem(
                        "日常节律",
                        "守住睡眠与三餐的小支点",
                        "哀伤与压力常会打乱身体节律。睡前 1 小时尽量减少反复翻看高情绪唤起的内容，保持规律进食与舒缓散步，给身心留出修复空间。"
                ),
                new AssessmentSupportResponse.GuidanceItem(
                        "专业支持",
                        "与可信任的人或专业力量连接",
                        "如果连续多日出现入睡困难、心慌难安或情绪难以排解，主动寻求学校/社区心理咨询师或医院心理科的专业支持，是一种温柔而有力的自我照顾。"
                )
        );

        List<AssessmentSupportResponse.HelplineItem> helplines = List.of(
                new AssessmentSupportResponse.HelplineItem(
                        "全国 24 小时心理援助热线（希望24热线）",
                        "400-161-9995",
                        "4001619995",
                        "全天 24 小时",
                        "提供全天候免费情绪倾诉、哀伤陪伴与心理危机干预支持。"
                ),
                new AssessmentSupportResponse.HelplineItem(
                        "全国统一心理援助服务热线",
                        "12356",
                        "12356",
                        "全天 24 小时（各地陆续并网）",
                        "国家卫生健康委统一心理援助公益热线，提供专业心理疏导与转介指引。"
                ),
                new AssessmentSupportResponse.HelplineItem(
                        "卫生健康公益热线心理援助专席",
                        "12320-5",
                        "12320",
                        "各省市服务时段（多数地区 24 小时）",
                        "公立卫生系统心理健康咨询与本地专业医疗支持指引。"
                )
        );

        return new AssessmentSupportResponse(title, comfort, prioritySupport, guidance, helplines, submittedAt);
    }

    private Map<Long, User> loadUserMap(List<PsychAssessment> list) {
        if (list.isEmpty()) {
            return Map.of();
        }
        Set<Long> userIds = list.stream().map(PsychAssessment::getUserId).collect(Collectors.toSet());
        return userMapper.selectBatchIds(userIds).stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
    }

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception e) {
            return "{}";
        }
    }

    private Map<String, Object> parseMap(String json) {
        if (json == null || json.isBlank()) {
            return Map.of();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return Map.of();
        }
    }

    private List<Integer> parseIntList(String json) {
        if (json == null || json.isBlank()) {
            return List.of();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> extractFactorsMap(Map<String, Object> subscales) {
        if (subscales == null) {
            return Map.of();
        }
        Object factors = subscales.get("factors");
        if (factors instanceof Map<?, ?> map) {
            return (Map<String, Object>) map;
        }
        return Map.of();
    }

    private String stageLabel(String stage) {
        if ("pre".equals(stage)) return "初次记录(前测)";
        if ("post".equals(stage)) return "阶段回访(后测)";
        return "日常记录";
    }

    private String riskLabel(String risk) {
        return switch (risk == null ? "" : risk) {
            case "high" -> "高关注预警";
            case "moderate" -> "中度关注";
            case "mild" -> "轻度关注";
            default -> "常态范围";
        };
    }

    private String csvEscape(String raw) {
        if (raw == null) {
            return "";
        }
        String escaped = raw.replace("\"", "\"\"");
        if (escaped.contains(",") || escaped.contains("\"") || escaped.contains("\n") || escaped.contains("\r")) {
            return "\"" + escaped + "\"";
        }
        return escaped;
    }

    private double round2(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }
}
