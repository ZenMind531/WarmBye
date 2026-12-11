package com.timefarewell.support;

import com.baomidou.mybatisplus.core.MybatisConfiguration;
import com.baomidou.mybatisplus.core.metadata.TableInfoHelper;
import com.timefarewell.entity.Comment;
import com.timefarewell.entity.Deceased;
import com.timefarewell.entity.FamilyMember;
import com.timefarewell.entity.MediaAsset;
import com.timefarewell.entity.Memory;
import com.timefarewell.entity.PsychAssessment;
import com.timefarewell.entity.TimeCapsule;
import com.timefarewell.entity.User;
import org.apache.ibatis.builder.MapperBuilderAssistant;

public final class MybatisPlusTestHelper {

    private static boolean initialized = false;

    private MybatisPlusTestHelper() {
    }

    public static synchronized void initEntityLambdaCache() {
        if (initialized) {
            return;
        }
        MapperBuilderAssistant assistant = new MapperBuilderAssistant(new MybatisConfiguration(), "");
        Class<?>[] entities = {
                User.class,
                Deceased.class,
                FamilyMember.class,
                Memory.class,
                TimeCapsule.class,
                Comment.class,
                MediaAsset.class,
                PsychAssessment.class
        };
        for (Class<?> entity : entities) {
            TableInfoHelper.initTableInfo(assistant, entity);
        }
        initialized = true;
    }
}
