package com.timefarewell.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.timefarewell.entity.TimeCapsule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface TimeCapsuleMapper extends BaseMapper<TimeCapsule> {

    /** 查到期待推送的胶囊 */
    @Select("SELECT * FROM time_capsule WHERE deleted = 0 AND enabled = 1 " +
            "AND status = 'pending' AND next_trigger_date <= #{now}")
    List<TimeCapsule> findDueCapsules(LocalDateTime now);
}
