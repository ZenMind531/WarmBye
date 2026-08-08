package com.timefarewell.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.timefarewell.entity.Deceased;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface DeceasedMapper extends BaseMapper<Deceased> {

    /** 查用户创建的+被邀请的逝者档案ID */
    @Select("SELECT d.id FROM deceased d " +
            "LEFT JOIN family_member fm ON d.id = fm.deceased_id " +
            "WHERE d.deleted = 0 AND (d.creator_id = #{userId} OR fm.user_id = #{userId})")
    List<Long> findAccessibleIds(Long userId);
}
