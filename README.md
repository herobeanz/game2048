# 2048 Game

Mini game 2048 viết bằng JavaScript thuần (khong framework), tach module ro rang cho engine, input, render UI va persistence.

## Tong quan

- Muc tieu: ghep o so de tao tile `2048`.
- Bang game kich thuoc `4x4`.
- Dieu khien bang phim mui ten (ho tro swipe tren thiet bi cam ung).
- Co `Score` hien tai va `Best` score (luu local qua `localStorage`).
- Co overlay khi thang (dat 2048) va khi thua (het nuoc di).

## Cau truc chinh

- `index.html`: khung trang va diem neo cho game board.
- `style.css`: giao dien va animation.
- `src/main.js`: diem vao khoi tao app.
- `src/app/AppController.js`: dieu phoi state machine, input, render, persistence.
- `src/game/engine/*`: logic xu ly move, spawn, game over.
- `src/input/InputController.js`: xu ly keyboard/touch input.
- `src/persistence/bestScoreStore.js`: luu/lay best score.

## Huong dan chay

### Cach 1: Mo truc tiep

1. Mo file `index.html` bang trinh duyet.
2. Bat dau choi ngay.

### Cach 2: Chay local server (khuyen dung)

Tu thu muc goc du an, dung mot trong cac lenh:

```bash
python -m http.server 5500
```

Sau do mo: `http://localhost:5500`

Neu ban dung Node.js, co the dung:

```bash
npx serve .
```

## Ghi chu

- Du an hien tai khong dung bundler va khong can buoc build.
- Thu muc `docs/` luu tai lieu y tuong, yeu cau va kien truc.
