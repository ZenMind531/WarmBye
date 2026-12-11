package com.timefarewell.service;

import com.timefarewell.common.BizException;
import com.timefarewell.dto.DeceasedCreateRequest;
import com.timefarewell.entity.Deceased;
import com.timefarewell.entity.FamilyMember;
import com.timefarewell.entity.Memory;
import com.timefarewell.mapper.CommentMapper;
import com.timefarewell.mapper.DeceasedMapper;
import com.timefarewell.mapper.FamilyMemberMapper;
import com.timefarewell.mapper.MemoryMapper;
import com.timefarewell.mapper.UserMapper;
import com.timefarewell.service.impl.DeceasedServiceImpl;
import com.timefarewell.support.MybatisPlusTestHelper;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;

import java.lang.reflect.Method;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DeceasedServiceTest {

    @Mock
    private DeceasedMapper deceasedMapper;
    @Mock
    private FamilyMemberMapper familyMemberMapper;
    @Mock
    private UserMapper userMapper;
    @Mock
    private MemoryMapper memoryMapper;
    @Mock
    private CommentMapper commentMapper;
    @Mock
    private MediaService mediaService;

    private DeceasedServiceImpl service;

    @BeforeAll
    static void initLambda() {
        MybatisPlusTestHelper.initEntityLambdaCache();
    }

    @BeforeEach
    void setUp() {
        service = new DeceasedServiceImpl(deceasedMapper, familyMemberMapper, userMapper, memoryMapper, commentMapper, mediaService);
    }

    @Test
    void eightCharInviteCodeIsRejectedWithHttp400() {
        assertThatThrownBy(() -> service.normalizeInviteCode("A7B9C2D4"))
                .isInstanceOf(BizException.class)
                .satisfies(ex -> assertThat(((BizException) ex).getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));
    }

    @Test
    void twelveCharLowercaseInviteCodeNormalizesAndJoinsIdempotently() {
        String raw = "  a7b9c2d4e6f8  ";
        assertThat(service.normalizeInviteCode(raw)).isEqualTo("A7B9C2D4E6F8");

        Deceased space = new Deceased();
        space.setId(15L);
        space.setCreatorId(1L);
        space.setName("外婆的院子");
        space.setInviteCode("A7B9C2D4E6F8");

        when(deceasedMapper.selectOne(any())).thenReturn(space);
        when(familyMemberMapper.selectCount(any())).thenReturn(1L);

        Deceased joined = service.join(2L, raw);
        assertThat(joined.getId()).isEqualTo(15L);
        verify(familyMemberMapper, never()).insert(any(FamilyMember.class));
    }

    @Test
    void createAndDeleteAreMarkedTransactional() throws NoSuchMethodException {
        Method createMethod = DeceasedServiceImpl.class.getMethod("create", long.class, DeceasedCreateRequest.class);
        Method deleteMethod = DeceasedServiceImpl.class.getMethod("delete", long.class, long.class);

        assertThat(createMethod.isAnnotationPresent(Transactional.class)).isTrue();
        assertThat(deleteMethod.isAnnotationPresent(Transactional.class)).isTrue();
    }

    @Test
    void deleteSpaceCascadesMemoriesCommentsMembersAndMedia() {
        Deceased space = new Deceased();
        space.setId(20L);
        space.setCreatorId(5L);

        Memory memory = new Memory();
        memory.setId(101L);
        memory.setDeceasedId(20L);

        when(deceasedMapper.selectById(20L)).thenReturn(space);
        when(deceasedMapper.findAccessibleIds(5L)).thenReturn(List.of(20L));
        when(memoryMapper.selectList(any())).thenReturn(List.of(memory));

        service.delete(5L, 20L);

        verify(mediaService).deleteByResource("memory", List.of(101L));
        verify(familyMemberMapper).delete(any());
        verify(deceasedMapper).deleteById(20L);
    }
}
