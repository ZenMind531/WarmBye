package com.timefarewell.service;

import com.timefarewell.common.BizException;
import com.timefarewell.dto.CapsuleResponse;
import com.timefarewell.entity.TimeCapsule;
import com.timefarewell.entity.User;
import com.timefarewell.mapper.TimeCapsuleMapper;
import com.timefarewell.mapper.UserMapper;
import com.timefarewell.service.impl.TimeCapsuleServiceImpl;
import com.timefarewell.support.MybatisPlusTestHelper;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TimeCapsuleServiceTest {

    @Mock
    private TimeCapsuleMapper capsuleMapper;

    @Mock
    private MediaService mediaService;

    @Mock
    private UserMapper userMapper;

    @Mock
    private CapsuleNotificationService notificationService;

    private TimeCapsuleServiceImpl service;

    @BeforeAll
    static void initLambda() {
        MybatisPlusTestHelper.initEntityLambdaCache();
    }

    @BeforeEach
    void setUp() {
        service = new TimeCapsuleServiceImpl(capsuleMapper, mediaService, userMapper, notificationService);
    }

    @Test
    void sealedCapsuleDoesNotExposeProtectedMessageOrMedia() {
        TimeCapsule capsule = buildCapsule(3L, 7L, LocalDateTime.now().plusDays(2), "pending", "不要提前看到", "/api/media/99");
        when(capsuleMapper.selectById(7L)).thenReturn(capsule);

        CapsuleResponse response = service.detail(3L, 7L);

        assertThat(response.status()).isEqualTo("pending");
        assertThat(response.message()).isNull();
        assertThat(response.mediaUrl()).isNull();
    }

    @Test
    void dueCapsuleTransitionsToReadyAndTriggersNotificationHookWhileStillHidingContentsUntilOpen() {
        TimeCapsule capsule = buildCapsule(3L, 8L, LocalDateTime.now().minusMinutes(5), "pending", "到期但尚未点开", "/api/media/100");
        User owner = new User();
        owner.setId(3L);
        owner.setNickname("时光旅人");
        when(capsuleMapper.selectById(8L)).thenReturn(capsule);
        when(userMapper.selectById(3L)).thenReturn(owner);

        CapsuleResponse response = service.detail(3L, 8L);

        assertThat(response.status()).isEqualTo("ready");
        assertThat(response.message()).isNull();
        assertThat(response.mediaUrl()).isNull();
        verify(notificationService).notifyCapsuleReady(capsule, owner);
    }

    @Test
    void scheduledRefreshPromotesDueCapsulesAndDispatchesNotificationHook() {
        TimeCapsule dueCapsule = buildCapsule(3L, 12L, LocalDateTime.now().minusMinutes(10), "pending", "定时到期", null);
        User owner = new User();
        owner.setId(3L);
        owner.setNickname("时光旅人");

        when(capsuleMapper.selectList(any())).thenReturn(List.of(dueCapsule));
        when(userMapper.selectBatchIds(any())).thenReturn(List.of(owner));

        int refreshed = service.refreshAllDueCapsules();

        assertThat(refreshed).isEqualTo(1);
        assertThat(dueCapsule.getStatus()).isEqualTo("ready");
        verify(capsuleMapper).updateById(dueCapsule);
        verify(notificationService).notifyCapsuleReady(dueCapsule, owner);
    }

    @Test
    void prematureOpenThrowsHttp409Conflict() {
        TimeCapsule capsule = buildCapsule(3L, 7L, LocalDateTime.now().plusHours(4), "pending", "封存文字", "/api/media/99");
        when(capsuleMapper.selectById(7L)).thenReturn(capsule);

        assertThatThrownBy(() -> service.open(3L, 7L))
                .isInstanceOf(BizException.class)
                .satisfies(ex -> assertThat(((BizException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT));

        verify(capsuleMapper, never()).updateById(any(TimeCapsule.class));
    }

    @Test
    void ownerCanOpenDueCapsuleAndReceiveProtectedContents() {
        TimeCapsule capsule = buildCapsule(3L, 9L, LocalDateTime.now().minusHours(1), "ready", "写给一年后的自己", "/api/media/101");
        when(capsuleMapper.selectById(9L)).thenReturn(capsule);

        CapsuleResponse response = service.open(3L, 9L);

        assertThat(response.status()).isEqualTo("opened");
        assertThat(response.message()).isEqualTo("写给一年后的自己");
        assertThat(response.mediaUrl()).isEqualTo("/api/media/101");
        verify(capsuleMapper).updateById(capsule);
    }

    @Test
    void nonOwnerAccessThrowsHttp403Forbidden() {
        TimeCapsule capsule = buildCapsule(3L, 9L, LocalDateTime.now().minusHours(1), "opened", "私密内容", "/api/media/101");
        when(capsuleMapper.selectById(9L)).thenReturn(capsule);

        assertThatThrownBy(() -> service.detail(999L, 9L))
                .isInstanceOf(BizException.class)
                .satisfies(ex -> assertThat(((BizException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN));
    }

    private TimeCapsule buildCapsule(long creatorId, long id, LocalDateTime unlockAt, String status, String message, String mediaUrl) {
        TimeCapsule c = new TimeCapsule();
        c.setId(id);
        c.setCreatorId(creatorId);
        c.setTitle("测试胶囊");
        c.setType("voice");
        c.setNextTriggerDate(unlockAt);
        c.setStatus(status);
        c.setMessage(message);
        c.setMediaUrl(mediaUrl);
        c.setDeliveryCount(0);
        c.setEnabled(1);
        return c;
    }
}
