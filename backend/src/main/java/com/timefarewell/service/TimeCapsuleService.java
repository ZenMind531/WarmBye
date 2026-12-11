package com.timefarewell.service;

import com.timefarewell.dto.CapsuleCreateRequest;
import com.timefarewell.dto.CapsuleResponse;
import com.timefarewell.dto.CapsuleUpdateRequest;

import java.util.List;

public interface TimeCapsuleService {

    List<CapsuleResponse> list(long userId);

    CapsuleResponse create(long userId, CapsuleCreateRequest request);

    CapsuleResponse detail(long userId, long id);

    CapsuleResponse open(long userId, long id);

    CapsuleResponse update(long userId, long id, CapsuleUpdateRequest request);

    void delete(long userId, long id);

    long countReadyCapsules(long userId);

    int refreshAllDueCapsules();
}
