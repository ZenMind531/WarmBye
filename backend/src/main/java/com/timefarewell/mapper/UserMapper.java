package com.timefarewell.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.timefarewell.entity.User;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface UserMapper extends BaseMapper<User> {
}
