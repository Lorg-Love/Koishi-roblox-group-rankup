// 为指定用户名分配 Testgroup 中 Testerrank 对应等级角色的完整流程。
// 所有群组、角色映射均来自调用方传入的配置，不在此文件硬编码任何固定值。

// 通过用户名解析 Roblox 用户信息（公开接口，无需 API Key）。
async function resolveUserByUsername(username) {
    const response = await fetch('https://users.roblox.com/v1/usernames/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernames: [username], excludeBannedUsers: false }),
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (!data || !Array.isArray(data.data) || data.data.length === 0) return null;
    const user = data.data[0];
    return { id: user.id, name: user.name, displayName: user.displayName };
}

// 读取群组信息，用于成功反馈中的群组名称。
async function getGroupInfo(groupId, apiKey) {
    const response = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}`, {
        method: 'GET',
        headers: { 'x-api-key': apiKey },
    });
    if (!response.ok) return null;
    return await response.json();
}

// 分页查找群组中 rank 等于目标值的角色，返回角色 id 与显示名。
async function getRoleByRank(groupId, rank, apiKey) {
    let pageToken;
    do {
        const url = `https://apis.roblox.com/cloud/v2/groups/${groupId}/roles?maxPageSize=100${pageToken ? '&pageToken=' + pageToken : ''}`;
        const response = await fetch(url, {
            method: 'GET',
            headers: { 'x-api-key': apiKey },
        });
        if (!response.ok) return { error: true };
        const data = await response.json();
        const roles = data.groupRoles || [];
        for (const role of roles) {
            if (Number(role.rank) === Number(rank)) {
                return { id: role.id, name: role.displayName || role.name, rank: role.rank };
            }
        }
        pageToken = data.nextPageToken;
    } while (pageToken);
    return null;
}

// 分页查找目标用户在群组中的成员关系，返回 membershipId 与当前 roleId。
async function getMembership(userId, groupId, apiKey) {
    let pageToken;
    do {
        const url = `https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships?maxPageSize=100${pageToken ? '&pageToken=' + pageToken : ''}`;
        const response = await fetch(url, {
            method: 'GET',
            headers: { 'x-api-key': apiKey },
        });
        if (!response.ok) return { error: true };
        const data = await response.json();
        const memberships = data.groupMemberships || [];
        for (const membership of memberships) {
            if (!membership.user || !membership.path || !membership.role) continue;
            const userParts = membership.user.split('/');
            const uid = userParts[userParts.length - 1];
            if (String(uid) === String(userId)) {
                const pathParts = membership.path.split('/');
                const membershipId = pathParts[pathParts.length - 1];
                const roleParts = membership.role.split('/');
                const roleId = roleParts[roleParts.length - 1];
                return { membershipId, roleId };
            }
        }
        pageToken = data.nextPageToken;
    } while (pageToken);
    return null;
}

// 调用 OpenCloud 接口为成员分配指定角色。
async function assignRole(membershipId, roleId, groupId, apiKey) {
    const response = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships/${membershipId}:assignRole`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
        },
        body: JSON.stringify({ role: `groups/${groupId}/roles/${roleId}` }),
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, message: data?.message || (response.ok ? '' : '未知错误') };
}

export async function grantTesterRole(username, groupId, rank, apiKey) {
    try {
        const user = await resolveUserByUsername(username);
        if (!user) return { ok: false, code: 'USER_NOT_FOUND', username };

        const group = await getGroupInfo(groupId, apiKey);
        if (!group) return { ok: false, code: 'GROUP_NOT_FOUND', groupId };

        const role = await getRoleByRank(groupId, rank, apiKey);
        if (role && role.error) return { ok: false, code: 'API_ERROR', message: '读取群组角色列表失败' };
        if (!role) return { ok: false, code: 'ROLE_NOT_FOUND', rank };

        const membership = await getMembership(user.id, groupId, apiKey);
        if (membership && membership.error) return { ok: false, code: 'API_ERROR', message: '读取群组成员关系失败' };
        if (!membership) return { ok: false, code: 'NOT_IN_GROUP', username };

        if (String(membership.roleId) === String(role.id)) {
            return { ok: false, code: 'ALREADY_HAS_ROLE', username: user.name, roleName: role.name, groupName: group.name };
        }

        const result = await assignRole(membership.membershipId, role.id, groupId, apiKey);
        if (!result.ok) {
            return { ok: false, code: 'API_ERROR', message: `分配角色失败：${result.message}` };
        }

        return {
            ok: true,
            username: user.name,
            roleName: role.name,
            groupName: group.name,
            groupId,
        };
    } catch (error) {
        return { ok: false, code: 'API_ERROR', message: error?.message || '发生网络或未知错误' };
    }
}
