# 웹앱 전용 게임 화면 명령. 쓰레기섬 배경 + 몬스터 + 체력바 + 효과를 그려 줍니다.
import json, _gfx

def _send(**op):
    _gfx.send(json.dumps(op))

def start(title="쓰레기섬 탈출"):
    # 게임 화면 열기
    _send(o="g_start", title=str(title))

def monster(name="페트라곤", hp=100):
    # 몬스터 등장: 페트라곤, 캔고블린, 비닐유령 (다른 이름이면 쓰레기 덩어리)
    _send(o="g_monster", name=str(name), hp=hp)

def boss_hp(hp):
    # 몬스터 체력바 바꾸기
    _send(o="g_bosshp", hp=hp)

def my_hp(hp, max_hp=None):
    # 내 하트 바꾸기
    _send(o="g_myhp", hp=hp, max=max_hp)

def effect(kind="hit", amount=None):
    # 효과: hit(명중) critical(크리티컬) miss(빗나감) hurt(내가 맞음) heal(회복) win(승리) lose(패배)
    _send(o="g_effect", kind=str(kind), amount=amount)

def say(text):
    # 몬스터 말풍선
    _send(o="g_say", text=str(text))

def wait(sec=1):
    # 화면 잠깐 멈추기
    _send(o="wait", ms=int(sec * 1000))
