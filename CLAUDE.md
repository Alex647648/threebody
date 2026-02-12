# SecondMe 集成项目

## 应用信息

- **App Name**: my-secondme-app
- **Client ID**: ee567e4a-***

## API 文档

开发时请参考官方文档：

| 文档 | 链接 |
|------|--------|
| 快速入门 | https://develop-docs.second.me/zh/docs |
| OAuth2 认证 | https://develop-docs.second.me/zh/docs/authentication/oauth2 |
| API 参考 | https://develop-docs.second.me/zh/docs/api-reference/secondme |
| 错误码 | https://develop-docs.second.me/zh/docs/errors |

## 关键信息

- API 基础 URL: https://app.mindos.com/gate/lab
- OAuth 授权 URL: https://go.second.me/oauth/
- Access Token 有效期: 2 小时
- Refresh Token 有效期: 30 天

> 所有 API 端点配置请参考 .secondme/state.json 中的 api 和 docs 字段

## 已选模块

- auth (必选)
- profile
- chat
- act

## 权限列表 (Scopes)

- user.info
- user.info.shades
- user.info.softmemory
- chat
