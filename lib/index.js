var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var src_exports = {};
__export(src_exports, {
  Config: () => Config,
  apply: () => apply,
  name: () => name
});
module.exports = __toCommonJS(src_exports);
var import_koishi = require("koishi");

// src/main.js
async function getGroupRoleId(targetRole, groupId, apiKey) {
  let response = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/roles?maxPageSize=20`, {
    method: "GET",
    headers: {
      "x-api-key": apiKey
    }
  });
  let data = await response.json();
  let pageToken = data.nextPageToken || 1;
  let currentPage = data.groupRoles;
  while (pageToken) {
    for (let role of currentPage) {
      if (role.rank === Number(targetRole)) {
        return Number(role.id);
      }
    }
    if (pageToken === 1) {
      pageToken = 0;
      continue;
    }
    ;
    let newResponse = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/roles?maxPageSize=20&pageToken=${pageToken}`, {
      method: "GET",
      headers: {
        "x-api-key": apiKey
      }
    });
    let newData = await newResponse.json();
    pageToken = newData.nextPageToken || 1;
    currentPage = newData.groupRoles;
  }
}
__name(getGroupRoleId, "getGroupRoleId");
async function getUserMembershipId(targetUserId, groupId, apiKey) {
  let response = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships?maxPageSize=50`, {
    method: "GET",
    headers: {
      "x-api-key": apiKey
    }
  });
  console.log(response.status !== 200 ? String(response.Status) + response.statusText : "请求成功，状态码 200。");
  let data = await response.json();
  if (response.status !== 200) {
    console.log(data.message);
  }
  ;
  let pageToken = data.nextPageToken || 1;
  let currentPage = data.groupMemberships;
  while (pageToken) {
    for (let membership of currentPage) {
      if (!membership.user || !membership.path) {
        continue;
      }
      ;
      let splitted = membership.user.split("/");
      let userId = splitted[splitted.length - 1];
      if (userId == targetUserId) {
        let splitted2 = membership.path.split("/");
        let membershipId = splitted2[splitted2.length - 1];
        let splitted22 = membership.role.split("/");
        let roleid = splitted22[splitted22.length - 1];
        console.log(membershipId, roleid);
        return { membershipId, roleid };
      }
    }
    if (pageToken === 1) {
      pageToken = 0;
      continue;
    }
    ;
    let newResponse = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships?maxPageSize=50&pageToken=${pageToken}`, {
      method: "GET",
      headers: {
        "x-api-key": apiKey
      }
    });
    if (!newResponse.ok) {
      warn("获取后续分页失败，错误码：", newResponse.status);
      break;
    }
    ;
    let newData = await newResponse.json();
    pageToken = newData.nextPageToken || 1;
    currentPage = newData.groupMemberships;
  }
}
__name(getUserMembershipId, "getUserMembershipId");
async function updateUserRole(targetRoleId, targetMembershipId, groupId, apiKey) {
  let response2 = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships/${targetMembershipId}:assignRole`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey
    },
    body: JSON.stringify({
      "role": `groups/${groupId}/roles/${targetRoleId}`
    })
  });
  let data2 = await response2.json();
  if (response2.status !== 200) {
    return "调整失败，错误：" + data2.message;
  } else {
    return "调整成功，请检查群组";
  }
  ;
}
__name(updateUserRole, "updateUserRole");
async function isaddroleupdateUserRole(targetRoleId, targetMembershipId, groupId, apiKey, roleid) {
  let response = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships/${targetMembershipId}:unassignRole`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey
    },
    body: JSON.stringify({
      "role": `groups/${groupId}/roles/${roleid}`
    })
  });
  let response2 = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships/${targetMembershipId}:assignRole`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey
    },
    body: JSON.stringify({
      "role": `groups/${groupId}/roles/${targetRoleId}`
    })
  });
  let data2 = await response2.json();
  console.log(data2);
  if (response2.status !== 200) {
    return "调整失败，错误：" + data2.message;
  } else {
    return "调整成功，请检查群组";
  }
  ;
}
__name(isaddroleupdateUserRole, "isaddroleupdateUserRole");
async function updateRoleProcess(userId, roleName, groupId, apiKey) {
  if (!userId || !roleName || !groupId) {
    console.log("参数无效：", { userId, roleName, groupId, apiKey });
    return "调整失败：参数无效";
  }
  let roleId = await getGroupRoleId(roleName, groupId, apiKey);
  let membershipId = await getUserMembershipId(userId, groupId, apiKey);
  console.log(membershipId.membershipId, membershipId.roleid, roleId);
  let g = await isaddroleupdateUserRole(roleId, membershipId.membershipId, groupId, apiKey, membershipId.roleid);
  return g;
}
__name(updateRoleProcess, "updateRoleProcess");
async function isaddroleupdateRoleProcess(userId, roleName, groupId, apiKey) {
  if (!userId || !roleName || !groupId) {
    console.log("参数无效：", { userId, roleName, groupId, apiKey });
    return "调整失败：参数无效";
  }
  console.log(groupId);
  let roleId = await getGroupRoleId(roleName, groupId, apiKey);
  let membershipId = await getUserMembershipId(userId, groupId, apiKey);
  console.log(membershipId.membershipId, membershipId.roleid);
  let g = await updateUserRole(roleId, membershipId.membershipId, groupId, apiKey);
  return g;
}
__name(isaddroleupdateRoleProcess, "isaddroleupdateRoleProcess");

// src/tg.js
async function getUserMembershipId2(targetUserId, groupId, apiKey) {
  let response = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/join-requests?maxPageSize=10`, {
    method: "GET",
    headers: {
      "x-api-key": apiKey
    }
  });
  console.log(response.status !== 200 ? String(response.Status) + response.statusText : "请求成功，状态码 200。");
  let data = await response.json();
  if (response.status !== 200) {
    console.log(data.message);
  }
  ;
  let pageToken = data.nextPageToken || 1;
  let currentPage = data.groupJoinRequests;
  console.log(currentPage);
  while (pageToken) {
    for (let membership of currentPage) {
      if (!membership.user || !membership.path) {
        continue;
      }
      ;
      let splitted = membership.user.split("/");
      let userId = splitted[splitted.length - 1];
      if (userId == targetUserId) {
        let splitted2 = membership.path.split("/");
        let membershipId = splitted2[splitted2.length - 1];
        return membershipId;
      }
    }
    if (pageToken === 1) {
      pageToken = 0;
      continue;
    }
    ;
    let newResponse = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships?maxPageSize=50&pageToken=${pageToken}`, {
      method: "GET",
      headers: {
        "x-api-key": apiKey
      }
    });
    if (!newResponse.ok) {
      warn("获取后续分页失败，错误码：", newResponse.status);
      break;
    }
    ;
    let newData = await newResponse.json();
    pageToken = newData.nextPageToken || 1;
    currentPage = newData.groupMemberships;
  }
}
__name(getUserMembershipId2, "getUserMembershipId");
async function updateUserRole2(targetMembershipId, groupId, apiKey) {
  let response = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/join-requests/${targetMembershipId}:accept`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey
    },
    body: JSON.stringify({
      "role": `groups/${groupId}/join-requests/${targetMembershipId}`
    })
  });
  let data = await response.json();
  if (response.status !== 200) {
    return "通过失败，错误：" + data.message;
  } else {
    return "通过成功，请检查群组";
  }
  ;
}
__name(updateUserRole2, "updateUserRole");
async function updateRoleProcesss(userId, groupId, apiKey) {
  let membershipId = await getUserMembershipId2(userId, groupId, apiKey);
  let g = await updateUserRole2(userId, groupId, apiKey);
  return g;
}
__name(updateRoleProcesss, "updateRoleProcesss");

// src/tgs.js
async function getUserMembershipId3(targetUserId, groupId, apiKey) {
  let response = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/join-requests?maxPageSize=10`, {
    method: "GET",
    headers: {
      "x-api-key": apiKey
    }
  });
  console.log(response.status !== 200 ? String(response.Status) + response.statusText : "请求成功");
  let data = await response.json();
  if (response.status !== 200) {
    console.log(data.message);
  }
  ;
  let pageToken = data.nextPageToken || 1;
  let currentPage = data.groupJoinRequests;
  while (pageToken) {
    for (let membership of currentPage) {
      if (!membership.user || !membership.path) {
        continue;
      }
      ;
      let splitted = membership.user.split("/");
      let userId = splitted[splitted.length - 1];
      if (userId == targetUserId) {
        let splitted2 = membership.path.split("/");
        let membershipId = splitted2[splitted2.length - 1];
        return membershipId;
      }
    }
    if (pageToken === 1) {
      pageToken = 0;
      continue;
    }
    ;
    let newResponse = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships?maxPageSize=50&pageToken=${pageToken}`, {
      method: "GET",
      headers: {
        "x-api-key": apiKey
      }
    });
    if (!newResponse.ok) {
      warn("获取后续分页失败，错误码：", newResponse.status);
      break;
    }
    ;
    let newData = await newResponse.json();
    pageToken = newData.nextPageToken || 1;
    currentPage = newData.groupMemberships;
  }
}
__name(getUserMembershipId3, "getUserMembershipId");
async function updateUserRole3(targetMembershipId, groupId, apiKey) {
  let response = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/join-requests/${targetMembershipId}:decline`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey
    },
    body: JSON.stringify({
      "role": `groups/${groupId}/join-requests/${targetMembershipId}`
    })
  });
  let data = await response.json();
  if (response.status !== 200) {
    return "拒绝失败，错误：" + data.message;
  } else {
    return "拒绝成功，请检查群组";
  }
  ;
}
__name(updateUserRole3, "updateUserRole");
async function updateRoleProces(userId, groupId, apiKey) {
  let membershipId = await getUserMembershipId3(userId, groupId, apiKey);
  let g = await updateUserRole3(membershipId, groupId, apiKey);
  return g;
}
__name(updateRoleProces, "updateRoleProces");

// src/get.js
async function GetUser(user_id, apiKey) {
  let response = await fetch(`https://apis.roblox.com/cloud/v2/users/${user_id}`, {
    method: "GET",
    headers: {
      "x-api-key": apiKey
    }
  });
  let s = await fetch(`https://apis.roblox.com/cloud/v2/users/${user_id}:generateThumbnail`, {
    method: "GET",
    headers: {
      "x-api-key": apiKey
    }
  });
  let f = await fetch(`https://friends.roblox.com/v1/users/${user_id}/friends/count`, {
    method: "GET",
    headers: {
      "x-api-key": apiKey
    }
  });
  console.log(response.status !== 200 ? String(response.Status) + response.statusText : "请求成功");
  let data = await response.json();
  let sa = await s.json();
  let fs = await f.json();
  if (response.status !== 200) {
    console.log(data.message);
  }
  ;
  let ver = "";
  if (data.idVerified) {
    ver = "是";
  } else {
    ver = "否";
  }
  let pr = "";
  if (data.premium) {
    pr = "是";
  } else {
    pr = "否";
  }
  let xx = "玩家用户名:\n" + data.name + "\n玩家昵称:\n" + data.displayName + "\n玩家简介:\n" + data.about + "\n创建时间:\n" + data.createTime + "\n用户语言:\n" + data.locale + "\n是否验证:\n" + ver + "\n是否拥有 Premium:\n" + pr + "\n好友数量:\n" + fs.count + "\n";
  return xx;
}
__name(GetUser, "GetUser");

// src/gettesterrole.js
async function resolveUserByUsername(username) {
  const response = await fetch("https://users.roblox.com/v1/usernames/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usernames: [username], excludeBannedUsers: false })
  });
  if (!response.ok) return null;
  const data = await response.json();
  if (!data || !Array.isArray(data.data) || data.data.length === 0) return null;
  const user = data.data[0];
  return { id: user.id, name: user.name, displayName: user.displayName };
}
__name(resolveUserByUsername, "resolveUserByUsername");
async function getGroupInfo(groupId, apiKey) {
  const response = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}`, {
    method: "GET",
    headers: { "x-api-key": apiKey }
  });
  if (!response.ok) return null;
  return await response.json();
}
__name(getGroupInfo, "getGroupInfo");
async function getRoleByRank(groupId, rank, apiKey) {
  let pageToken;
  do {
    const url = `https://apis.roblox.com/cloud/v2/groups/${groupId}/roles?maxPageSize=100${pageToken ? "&pageToken=" + pageToken : ""}`;
    const response = await fetch(url, {
      method: "GET",
      headers: { "x-api-key": apiKey }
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
__name(getRoleByRank, "getRoleByRank");
async function getMembership(userId, groupId, apiKey) {
  let pageToken;
  do {
    const url = `https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships?maxPageSize=100${pageToken ? "&pageToken=" + pageToken : ""}`;
    const response = await fetch(url, {
      method: "GET",
      headers: { "x-api-key": apiKey }
    });
    if (!response.ok) return { error: true };
    const data = await response.json();
    const memberships = data.groupMemberships || [];
    for (const membership of memberships) {
      if (!membership.user || !membership.path || !membership.role) continue;
      const userParts = membership.user.split("/");
      const uid = userParts[userParts.length - 1];
      if (String(uid) === String(userId)) {
        const pathParts = membership.path.split("/");
        const membershipId = pathParts[pathParts.length - 1];
        const roleParts = membership.role.split("/");
        const roleId = roleParts[roleParts.length - 1];
        return { membershipId, roleId };
      }
    }
    pageToken = data.nextPageToken;
  } while (pageToken);
  return null;
}
__name(getMembership, "getMembership");
async function assignRole(membershipId, roleId, groupId, apiKey) {
  const response = await fetch(`https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships/${membershipId}:assignRole`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey
    },
    body: JSON.stringify({ role: `groups/${groupId}/roles/${roleId}` })
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, message: data?.message || (response.ok ? "" : "未知错误") };
}
__name(assignRole, "assignRole");
async function grantTesterRole(username, groupId, rank, apiKey) {
  try {
    const user = await resolveUserByUsername(username);
    if (!user) return { ok: false, code: "USER_NOT_FOUND", username };
    const group = await getGroupInfo(groupId, apiKey);
    if (!group) return { ok: false, code: "GROUP_NOT_FOUND", groupId };
    const role = await getRoleByRank(groupId, rank, apiKey);
    if (role && role.error) return { ok: false, code: "API_ERROR", message: "读取群组角色列表失败" };
    if (!role) return { ok: false, code: "ROLE_NOT_FOUND", rank };
    const membership = await getMembership(user.id, groupId, apiKey);
    if (membership && membership.error) return { ok: false, code: "API_ERROR", message: "读取群组成员关系失败" };
    if (!membership) return { ok: false, code: "NOT_IN_GROUP", username };
    if (String(membership.roleId) === String(role.id)) {
      return { ok: false, code: "ALREADY_HAS_ROLE", username: user.name, roleName: role.name, groupName: group.name };
    }
    const result = await assignRole(membership.membershipId, role.id, groupId, apiKey);
    if (!result.ok) {
      return { ok: false, code: "API_ERROR", message: `分配角色失败：${result.message}` };
    }
    return {
      ok: true,
      username: user.name,
      roleName: role.name,
      groupName: group.name,
      groupId
    };
  } catch (error) {
    return { ok: false, code: "API_ERROR", message: error?.message || "发生网络或未知错误" };
  }
}
__name(grantTesterRole, "grantTesterRole");

// src/index.ts
var import_path = require("path");
var name = "roblox-group-rankup";
var Config = import_koishi.Schema.intersect([
  import_koishi.Schema.object({
    Groupid: import_koishi.Schema.string().description("Roblox 群组 ID"),
    Apikey: import_koishi.Schema.string().description("Roblox 个人账号的 API Key"),
    IsGroup: import_koishi.Schema.boolean().description("是否开启多群组模式？").default(false),
    Authority: import_koishi.Schema.natural().description("调用指令所需的最低权限等级（读取玩家信息除外）").default(1),
    Testgroup: import_koishi.Schema.string().description("gettesterrole 指令使用的目标群组 ID（Testgroup）"),
    Testerrank: import_koishi.Schema.number().description("gettesterrole 指令要分配的等级数值（Testerrank）")
  })
]);
function apply(ctx, config) {
  ctx.inject(["console"], (ctx2) => {
    ctx2.console.addEntry({
      dev: (0, import_path.resolve)(__dirname, "../client/index.ts"),
      prod: (0, import_path.resolve)(__dirname, "../dist")
    });
  });
  if (config.IsGroup = false) {
    ctx.command("upgraderole <userid> <rank> <isaddrole:string> 升级指定用户在群组中的等级", "升级指定用户在群组中的等级", { authority: config.Authority }).action(async ({ session }, userid, description, isaddrole) => {
      console.log(isaddrole);
      if (isaddrole = "yes") {
        const g = await updateRoleProcess(userid, description, config.Groupid, config.Apikey);
        if (session) {
          session.send(g);
        }
      } else {
        const g = await isaddroleupdateRoleProcess(userid, description, config.Groupid, config.Apikey);
        if (session) {
          session.send(g);
        }
      }
    });
    ctx.command("acceptrequest <userid> 通过指定用户在群组中的加入申请", "通过指定用户在群组中的加入申请", { authority: config.Authority }).action(async ({ session }, userid) => {
      const g = await updateRoleProcesss(userid, config.Groupid, config.Apikey);
      if (session) {
        session.send(g);
      }
    });
    ctx.command("rejectrequest <userid> 拒绝指定用户在群组中的加入申请", "拒绝指定用户在群组中的加入申请", { authority: config.Authority }).action(async ({ session }, userid) => {
      const g = await updateRoleProces(userid, config.Groupid, config.Apikey);
      if (session) {
        session.send(g);
      }
    });
    ctx.command("getuserinfo <userid> 查看指定 Roblox 用户的详细信息", "查看指定 Roblox 用户的详细信息", { authority: 0 }).action(async ({ session }, userid) => {
      const g = await GetUser(userid, config.Apikey);
      if (session) {
        session.send(g);
      }
    });
  } else {
    ctx.command("upgraderole <userid> <rank> <isaddrole:string> <groupid> 升级指定用户在群组中的等级", "升级指定用户在群组中的等级", { authority: config.Authority }).action(async ({ session }, userid, description, isaddrole, Groupid) => {
      console.log(isaddrole);
      if (isaddrole === "yes") {
        const g = await updateRoleProcess(userid, description, Groupid, config.Apikey);
        if (session) {
          session.send(g);
        }
      } else {
        const g = await isaddroleupdateRoleProcess(userid, description, Groupid, config.Apikey);
        if (session) {
          session.send(g);
        }
      }
    });
    ctx.command("acceptrequest <userid> <groupid> 通过指定用户在群组中的加入申请", "通过指定用户在群组中的加入申请", { authority: config.Authority }).action(async ({ session }, userid, Groupid) => {
      const g = await updateRoleProcesss(userid, Groupid, config.Apikey);
      if (session) {
        session.send(g);
      }
    });
    ctx.command("rejectrequest <userid> <groupid> 拒绝指定用户在群组中的加入申请", "拒绝指定用户在群组中的加入申请", { authority: config.Authority }).action(async ({ session }, userid, Groupid) => {
      const g = await updateRoleProces(userid, Groupid, config.Apikey);
      if (session) {
        session.send(g);
      }
    });
    ctx.command("getuserinfo <userid> 查看指定 Roblox 用户的详细信息", "查看指定 Roblox 用户的详细信息", { authority: 0 }).action(async ({ session }, userid) => {
      const g = await GetUser(userid, config.Apikey);
      if (session) {
        session.send(g);
      }
    });
  }
  ctx.command("gettesterrole <username> 为指定用户添加 Testgroup 中 Testerrank 对应的等级角色", "为指定用户添加 Testgroup 中 Testerrank 对应的等级角色", { authority: 0 }).userFields(["authority"]).action(async ({ session }, username) => {
    if (!session) return;
    if (!session.user || session.user.authority < 1) {
      return "权限不足：你的权限等级不足，无法使用 gettesterrole 指令。";
    }
    if (!config.Testgroup) {
      return "执行失败：未找到 Testgroup 配置项，请先在插件配置中设置目标群组 ID。";
    }
    if (config.Testerrank == null) {
      return "执行失败：Testerrank 配置值缺失，请先在插件配置中设置目标等级。";
    }
    if (!username) {
      return "执行失败：请提供目标用户名，正确格式为 gettesterrole {username}";
    }
    const result = await grantTesterRole(String(username), String(config.Testgroup), Number(config.Testerrank), config.Apikey);
    if (!result.ok) {
      switch (result.code) {
        case "USER_NOT_FOUND":
          return `执行失败：目标用户「${username}」不存在。`;
        case "GROUP_NOT_FOUND":
          return `执行失败：Testgroup 配置的群组（${config.Testgroup}）无效或无法访问，请检查 Testgroup 配置。`;
        case "ROLE_NOT_FOUND":
          return `执行失败：在群组中未找到 rank 为 ${config.Testerrank} 的角色，请检查 Testerrank 配置。`;
        case "NOT_IN_GROUP":
          return `执行失败：用户「${username}」不在该群组中，无法分配角色。`;
        case "ALREADY_HAS_ROLE":
          return `执行失败：用户「${result.username}」已拥有角色「${result.roleName}」，无需重复添加。`;
        default:
          return `执行失败：${result.message || "发生未知错误，请稍后重试。"}`;
      }
    }
    return `执行成功：已为用户「${result.username}」添加角色「${result.roleName}」（群组：${result.groupName}，ID：${result.groupId}）。`;
  });
}
__name(apply, "apply");
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Config,
  apply,
  name
});
