package com.timefarewell.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("memorial_order")
public class MemorialOrder {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 下单用户ID */
    private Long userId;

    /** 关联逝者ID */
    private Long deceasedId;

    /** 订单类型: book-纪念册, card-二维码卡 */
    private String orderType;

    /** 订单号 */
    private String orderNo;

    /** 金额 */
    private BigDecimal amount;

    /** 状态: pending, paid, printing, shipped, completed, cancelled */
    private String status;

    /** 排版数据（JSON） */
    private String layoutData;

    /** 收件人姓名 */
    private String receiverName;

    /** 收件人电话 */
    private String receiverPhone;

    /** 收件地址 */
    private String receiverAddress;

    /** 物流公司 */
    private String logisticsCompany;

    /** 物流单号 */
    private String logisticsNo;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
