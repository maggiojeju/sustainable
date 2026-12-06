# 웹앱 전용 turtle (자주 쓰는 명령만). 그림은 웹앱 화면이 그립니다.
import math, json, _gfx

def _send(**op):
    _gfx.send(json.dumps(op))

_COLORS = {"빨강": "red", "주황": "orange", "노랑": "gold", "초록": "green", "파랑": "blue", "남색": "navy",
           "보라": "purple", "검정": "black", "하양": "white", "회색": "gray", "분홍": "pink", "갈색": "brown", "하늘": "skyblue"}

def _c(v):
    if isinstance(v, (tuple, list)):
        vals = [float(x) for x in v]
        if all(x <= 1 for x in vals):
            vals = [x * 255 for x in vals]
        return "rgb(%d,%d,%d)" % tuple(int(x) for x in vals[:3])
    return _COLORS.get(str(v), str(v))

class Turtle:
    def __init__(self, shape="classic", visible=True):
        self._x = 0.0; self._y = 0.0; self._h = 0.0
        self._pen = True; self._pc = "black"; self._fc = "black"; self._w = 2
        self._speed = 6; self._shown = visible; self._fill = None
        self._tur()

    def _tur(self):
        _send(o="tur", x=self._x, y=self._y, h=self._h, show=self._shown, c=self._pc)

    def _move(self, x, y, show=True):
        if self._pen:
            _send(o="line", a=[self._x, self._y, x, y], c=self._pc, w=self._w, sp=self._speed)
        else:
            _send(o="move", a=[self._x, self._y, x, y], sp=self._speed)
        self._x, self._y = float(x), float(y)
        if self._fill is not None:
            self._fill.append([self._x, self._y])
        if show:
            self._tur()

    def forward(self, d):
        r = math.radians(self._h)
        self._move(self._x + d * math.cos(r), self._y + d * math.sin(r))
    fd = forward
    def backward(self, d): self.forward(-d)
    bk = back = backward
    def left(self, a): self._h = (self._h + a) % 360; self._tur()
    lt = left
    def right(self, a): self.left(-a)
    rt = right
    def setheading(self, a): self._h = a % 360; self._tur()
    seth = setheading
    def goto(self, x, y=None):
        if y is None: x, y = x
        self._move(x, y)
    setpos = setposition = goto
    def setx(self, x): self._move(x, self._y)
    def sety(self, y): self._move(self._x, y)
    def home(self): self.goto(0, 0); self.setheading(0)
    def penup(self): self._pen = False
    pu = up = penup
    def pendown(self): self._pen = True
    pd = down = pendown
    def isdown(self): return self._pen
    def pensize(self, w=None):
        if w is None: return self._w
        self._w = w
    width = pensize
    def speed(self, s=None):
        if s is None: return self._speed
        names = {"fastest": 0, "fast": 10, "normal": 6, "slow": 3, "slowest": 1}
        self._speed = names.get(s, 6) if isinstance(s, str) else s
    def pencolor(self, *c):
        if not c: return self._pc
        self._pc = _c(c[0] if len(c) == 1 else c); self._tur()
    def fillcolor(self, *c):
        if not c: return self._fc
        self._fc = _c(c[0] if len(c) == 1 else c)
    def color(self, *c):
        if not c: return (self._pc, self._fc)
        if len(c) == 1: self.pencolor(c[0]); self.fillcolor(c[0])
        elif len(c) == 2: self.pencolor(c[0]); self.fillcolor(c[1])
        else: self.pencolor(c); self.fillcolor(c)
    def begin_fill(self): self._fill = [[self._x, self._y]]
    def end_fill(self):
        if self._fill and len(self._fill) > 2:
            _send(o="fill", pts=self._fill, c=self._fc, pc=self._pc if self._pen else None, w=self._w)
        self._fill = None
    def circle(self, radius, extent=360, steps=None):
        n = steps or max(12, int(abs(extent) / 8))
        step_len = 2 * math.pi * abs(radius) * abs(extent) / 360 / n
        turn = extent / n * (1 if radius >= 0 else -1)
        for i in range(n):
            self._h = (self._h + turn / 2) % 360
            r = math.radians(self._h)
            d = step_len if extent >= 0 else -step_len
            self._move(self._x + d * math.cos(r), self._y + d * math.sin(r), show=False)
            self._h = (self._h + turn / 2) % 360
        self._tur()
    def dot(self, size=None, *color):
        c = _c(color[0] if len(color) == 1 else color) if color else self._pc
        _send(o="dot", x=self._x, y=self._y, r=(size or max(self._w + 4, self._w * 2)) / 2, c=c)
    def write(self, text, move=False, align="left", font=("Arial", 12, "normal")):
        size = font[1] if isinstance(font, (tuple, list)) and len(font) > 1 else 12
        _send(o="text", x=self._x, y=self._y, t=str(text), c=self._pc, size=size, align=align)
    def hideturtle(self): self._shown = False; self._tur()
    ht = hideturtle
    def showturtle(self): self._shown = True; self._tur()
    st = showturtle
    def isvisible(self): return self._shown
    def position(self): return (round(self._x, 2), round(self._y, 2))
    pos = position
    def xcor(self): return self._x
    def ycor(self): return self._y
    def heading(self): return self._h
    def distance(self, x, y=None):
        if y is None: x, y = x
        return math.hypot(self._x - x, self._y - y)
    def clear(self): _send(o="clear")
    def reset(self): _send(o="clear"); self.__init__()
    def shape(self, *a): pass
    def shapesize(self, *a, **k): pass
    def stamp(self): self.dot(self._w * 6)

class _Screen:
    def bgcolor(self, *c): _send(o="bg", c=_c(c[0] if len(c) == 1 else c))
    def title(self, *a): pass
    def setup(self, *a, **k): pass
    def tracer(self, *a, **k): pass
    def update(self): pass
    def exitonclick(self): pass
    def mainloop(self): pass
    def clear(self): _send(o="clear")
    def bye(self): pass

_screen = _Screen()
def Screen(): return _screen
Pen = RawTurtle = Turtle
_default = None
def _t():
    global _default
    if _default is None:
        _default = Turtle()
    return _default

def _wrap(n):
    return lambda *a, **k: getattr(_t(), n)(*a, **k)

for _name in ["forward", "fd", "backward", "bk", "back", "left", "lt", "right", "rt", "setheading", "seth", "goto",
              "setpos", "setposition", "setx", "sety", "home", "penup", "pu", "up", "pendown", "pd", "down", "pensize",
              "width", "speed", "pencolor", "fillcolor", "color", "begin_fill", "end_fill", "circle", "dot", "write",
              "hideturtle", "ht", "showturtle", "st", "position", "pos", "xcor", "ycor", "heading", "distance",
              "shape", "shapesize", "stamp", "isdown", "isvisible"]:
    globals()[_name] = _wrap(_name)

def bgcolor(*c): _screen.bgcolor(*c)
def clear(): _screen.clear()
def reset(): _t().reset()
def done(): pass
mainloop = exitonclick = done
def title(*a): pass
def setup(*a, **k): pass
def tracer(*a, **k): pass
def update(): pass
