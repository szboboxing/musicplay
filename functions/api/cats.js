// 云端歌单分类：GET 公开返回分类列表（首页按分类分组展示，后台用于下拉与分类管理）
import { json, callMedia } from './_shared.js';

export async function onRequestGet({ env }) {
  try {
    const res = await callMedia(env, '/list');
    if (!res.ok) return json({ cats: [] }, 200);
    const data = await res.json();
    const cats = Array.isArray(data.cats) ? data.cats : [];
    return json({ cats: cats }, 200);
  } catch (e) {
    return json({ cats: [] }, 200);
  }
}
