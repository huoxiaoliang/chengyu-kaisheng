# -*- coding: utf-8 -*-
"""
成语开演啦 · 离线朗读旁白批量生成（edge-tts / 微软神经语音）

用法：
    python tools/make-narration-mp3.py            # 生成全部 27 段
    python tools/make-narration-mp3.py --voice zh-CN-YunxiNeural

- 音源：edge-tts（调用微软 Edge 神经语音，免费、无需 API 密钥；非官方接口，理论上可能变动）
- 产物：minigame/audio/narration-{成语id}-{teach|quiz|review}.mp3，随小游戏包内置，离线播放
- 文本来源：js/content.js 中每个成语 3 个场景的 narration 字段（tools/_narrations.json 为导出快照）
- 若文件已存在则跳过，可重复运行；换音色后删除旧文件再跑即可
"""
import argparse
import asyncio
import json
import os
import sys

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "minigame", "audio")
MANIFEST = os.path.join(ROOT, "tools", "_narrations.json")
VOICE = "zh-CN-XiaoxiaoNeural"  # 晓晓，温暖女声，适合讲故事
RATE = "-10%"  # 略放慢，适合儿童


async def synth_one(key, text, voice, out_path):
    communicate = edge_tts.Communicate(text, voice, rate=RATE)
    await communicate.save(out_path)


async def main():
    parser = argparse.ArgumentParser(description="批量生成离线朗读旁白 MP3")
    parser.add_argument("--voice", default=VOICE, help="edge-tts 音色，默认晓晓")
    args = parser.parse_args()

    with open(MANIFEST, "r", encoding="utf-8") as fh:
        manifest = json.load(fh)

    os.makedirs(AUDIO_DIR, exist_ok=True)
    todo = []
    for key, text in manifest.items():
        out_path = os.path.join(AUDIO_DIR, "narration-%s.mp3" % key)
        if os.path.exists(out_path) and os.path.getsize(out_path) > 44:
            print("skip  %s" % key)
        else:
            todo.append((key, text, out_path))

    if not todo:
        print("全部 27 段已存在，无需生成")
        return
    print("待生成 %d 段（音色 %s，语速 %s）…" % (len(todo), args.voice, RATE))
    failed = []
    for key, text, out_path in todo:
        try:
            await synth_one(key, text, args.voice, out_path)
            size = os.path.getsize(out_path)
            print("ok    %s  %d bytes" % (key, size))
        except Exception as exc:  # 网络抖动等：记录后继续，最后统一报告
            print("FAIL  %s  %s" % (key, exc))
            failed.append(key)
    if failed:
        print("失败 %d 段：%s" % (len(failed), ", ".join(failed)))
        sys.exit(1)
    print("完成：%d 段 MP3 已写入 %s" % (len(todo), AUDIO_DIR))


if __name__ == "__main__":
    asyncio.run(main())
