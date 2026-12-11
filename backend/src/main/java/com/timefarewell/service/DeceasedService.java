package com.timefarewell.service;

import com.timefarewell.dto.DeceasedCreateRequest;
import com.timefarewell.dto.DeceasedUpdateRequest;
import com.timefarewell.entity.Deceased;
import com.timefarewell.entity.FamilyMember;

import java.util.List;

public interface DeceasedService {

    String normalizeInviteCode(String value);

    List<Deceased> list(long userId);

    Deceased create(long userId, DeceasedCreateRequest request);

    Deceased detail(long userId, long id);

    Deceased update(long userId, long id, DeceasedUpdateRequest request);

    void delete(long userId, long id);

    void addMember(long userId, long id, String phone);

    Deceased join(long userId, String inviteCode);

    List<FamilyMember> members(long userId, long id);

    void removeMember(long userId, long id, long memberUserId);
}
