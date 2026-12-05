import { Bot, Context, Database, Fragment, h, Schema } from 'koishi'

import { updateRoleProcess, isaddroleupdateRoleProcess } from './main.js';
import { updateRoleProcesss } from './tg.js';
import { updateRoleProces } from './tgs.js';
import { GetUser } from './get.js';
import { grantTesterRole } from './gettesterrole.js';

import { } from '@koishijs/plugin-console'
import { resolve } from 'path'

export const name = 'roblox-group-rankup'

export interface Config {
  Groupid: string
  Apikey: string
  IsGroup: Boolean
  Authority: number
  Testgroup: string
  Testerrank: number
}

export const Config: Schema = Schema.intersect([
  Schema.object({
    Groupid: Schema.string().description('Roblox 群组 ID'),
    Apikey: Schema.string().description('Roblox 个人账号的 API Key'),
    IsGroup: Schema.boolean().description('是否开启多群组模式？').default(false),
    Authority: Schema.natural().description('调用指令所需的最低权限等级（读取玩家信息除外）').default(1),
    Testgroup: Schema.string().description('gettesterrole 指令使用的目标群组 ID（Testgroup）'),
    Testerrank: Schema.number().description('gettesterrole 指令要分配的等级数值（Testerrank）'),
  })
])

export function apply(ctx: Context, config: Config) {
  ctx.inject(['console'], (ctx) => {
    ctx.console.addEntry({
      dev: resolve(__dirname, '../client/index.ts'),
      prod: resolve(__dirname, '../dist'),
    })
  })
  if (config.IsGroup = false) {
    ctx.command('upgraderole <userid> <rank> <isaddrole:string> 升级指定用户在群组中的等级', '升级指定用户在群组中的等级', { authority: config.Authority })
      .action(async ({ session }, userid, description, isaddrole) => {
        console.log(isaddrole);
        if (isaddrole = "yes") {
          const g = await updateRoleProcess(userid, description, config.Groupid, config.Apikey);
          if (session) {
            session.send(g)
          }
        }
        else {
          const g = await isaddroleupdateRoleProcess(userid, description, config.Groupid, config.Apikey);
          if (session) {
            session.send(g)
          }
        }
      });
    ctx.command('acceptrequest <userid> 通过指定用户在群组中的加入申请', '通过指定用户在群组中的加入申请', { authority: config.Authority })
      .action(async ({ session }, userid) => {
        const g = await updateRoleProcesss(userid, config.Groupid, config.Apikey);
        if (session) {
          session.send(g)
        }
      });
    ctx.command('rejectrequest <userid> 拒绝指定用户在群组中的加入申请', '拒绝指定用户在群组中的加入申请', { authority: config.Authority })
      .action(async ({ session }, userid) => {
        const g = await updateRoleProces(userid, config.Groupid, config.Apikey);
        if (session) {
          session.send(g)
        }
      });
    ctx.command('getuserinfo <userid> 查看指定 Roblox 用户的详细信息', '查看指定 Roblox 用户的详细信息', { authority: 0 })
      .action(async ({ session }, userid) => {
        const g = await GetUser(userid, config.Apikey);
        if (session) {
          session.send(g)
        }
      });
  } else {
    ctx.command('upgraderole <userid> <rank> <isaddrole:string> <groupid> 升级指定用户在群组中的等级', '升级指定用户在群组中的等级', { authority: config.Authority })
      .action(async ({ session }, userid, description, isaddrole, Groupid) => {
        console.log(isaddrole);
        if (isaddrole === "yes" ) {
          const g = await updateRoleProcess(userid, description, Groupid, config.Apikey);
          if (session) {
            session.send(g)
          }
        }
        else {
          const g = await isaddroleupdateRoleProcess(userid, description, Groupid, config.Apikey);
          if (session) {
            session.send(g)
          }
        }
      });
    ctx.command('acceptrequest <userid> <groupid> 通过指定用户在群组中的加入申请', '通过指定用户在群组中的加入申请', { authority: config.Authority })
      .action(async ({ session }, userid, Groupid) => {
        const g = await updateRoleProcesss(userid, Groupid, config.Apikey);
        if (session) {
          session.send(g)
        }
      });
    ctx.command('rejectrequest <userid> <groupid> 拒绝指定用户在群组中的加入申请', '拒绝指定用户在群组中的加入申请', { authority: config.Authority })
      .action(async ({ session }, userid, Groupid) => {
        const g = await updateRoleProces(userid, Groupid, config.Apikey);
        if (session) {
          session.send(g)
        }
      });
    ctx.command('getuserinfo <userid> 查看指定 Roblox 用户的详细信息', '查看指定 Roblox 用户的详细信息', { authority: 0 })
      .action(async ({ session }, userid) => {
        const g = await GetUser(userid, config.Apikey);
        if (session) {
          session.send(g)
        }
      });
  }

  ctx.command('gettesterrole <username> 为指定用户添加 Testgroup 中 Testerrank 对应的等级角色', '为指定用户添加 Testgroup 中 Testerrank 对应的等级角色', { authority: 0 })
    .userFields(['authority'])
    .action(async ({ session }, username) => {
      if (!session) return
      // 仅权限等级 >= 1 的用户可触发
      if (!session.user || session.user.authority < 1) {
        return '权限不足：你的权限等级不足，无法使用 gettesterrole 指令。'
      }
      if (!config.Testgroup) {
        return '执行失败：未找到 Testgroup 配置项，请先在插件配置中设置目标群组 ID。'
      }
      if (config.Testerrank == null) {
        return '执行失败：Testerrank 配置值缺失，请先在插件配置中设置目标等级。'
      }
      if (!username) {
        return '执行失败：请提供目标用户名，正确格式为 gettesterrole {username}'
      }
      const result = await grantTesterRole(String(username), String(config.Testgroup), Number(config.Testerrank), config.Apikey)
      if (!result.ok) {
        switch (result.code) {
          case 'USER_NOT_FOUND':
            return `执行失败：目标用户「${username}」不存在。`
          case 'GROUP_NOT_FOUND':
            return `执行失败：Testgroup 配置的群组（${config.Testgroup}）无效或无法访问，请检查 Testgroup 配置。`
          case 'ROLE_NOT_FOUND':
            return `执行失败：在群组中未找到 rank 为 ${config.Testerrank} 的角色，请检查 Testerrank 配置。`
          case 'NOT_IN_GROUP':
            return `执行失败：用户「${username}」不在该群组中，无法分配角色。`
          case 'ALREADY_HAS_ROLE':
            return `执行失败：用户「${result.username}」已拥有角色「${result.roleName}」，无需重复添加。`
          default:
            return `执行失败：${result.message || '发生未知错误，请稍后重试。'}`
        }
      }
      return `执行成功：已为用户「${result.username}」添加角色「${result.roleName}」（群组：${result.groupName}，ID：${result.groupId}）。`
    })
}
