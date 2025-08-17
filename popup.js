document.addEventListener('DOMContentLoaded', () => {
    // UI要素の取得
    const canvas = document.getElementById('faceCanvas');
    const ctx = canvas.getContext('2d');
    const energySlider = document.getElementById('energy');
    const stressSlider = document.getElementById('stress');
    const sleepinessSlider = document.getElementById('sleepiness');
    const copyButton = document.getElementById('copyButton');
    const messageDiv = document.getElementById('message');

    // 顔の描画設定
    const faceRadius = 90;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    /**
     * 現在のスライダーの値に基づいて顔を描画する関数
     */
    function drawFace() {
        // スライダーの値を取得 (0-100)
        const energy = parseInt(energySlider.value);
        const stress = parseInt(stressSlider.value);
        const sleepiness = parseInt(sleepinessSlider.value);

        // キャンバスをクリア
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 1. 顔の輪郭
        ctx.beginPath();
        ctx.arc(centerX, centerY, faceRadius, 0, Math.PI * 2, true);
        ctx.fillStyle = '#FFDE7A'; // 顔の色
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        ctx.stroke();

        // 2. 目
        const eyeY = centerY - 20;
        const eyeRadiusX = 10;
        // 眠気が強いほど目が閉じる
        const eyeRadiusY = 10 - (sleepiness / 100) * 8;
        // 左目
        drawEye(centerX - 40, eyeY, eyeRadiusX, eyeRadiusY);
        // 右目
        drawEye(centerX + 40, eyeY, eyeRadiusX, eyeRadiusY);

        // 3. 眉毛
        const eyebrowY = eyeY - 20;
        // ストレスが高いほど眉が下がり、角度がつく
        const stressAngle = (stress / 100) * 0.4; // 角度の変化
        const stressYOffset = (stress / 100) * 10; // Y位置の変化
        // 左眉
        drawEyebrow(centerX - 40, eyebrowY + stressYOffset, 15, 3, -stressAngle);
        // 右眉
        drawEyebrow(centerX + 40, eyebrowY + stressYOffset, 15, 3, stressAngle);


        // 4. 口
        const mouthY = centerY + 30;
        const mouthWidth = 50;
        // 元気度に応じて口角が上下する
        // (energy - 50) は -50 から 50 の範囲になる
        const mouthCurvature = (energy - 50) / 50 * 20;
        ctx.beginPath();
        ctx.moveTo(centerX - mouthWidth / 2, mouthY);
        // 二次ベジェ曲線で口を描画
        ctx.quadraticCurveTo(centerX, mouthY + mouthCurvature, centerX + mouthWidth / 2, mouthY);
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#333';
        ctx.stroke();
    }

    /**
     * 目を描画するヘルパー関数
     * @param {number} x - 中心のX座標
     * @param {number} y - 中心のY座標
     * @param {number} radiusX - 横方向の半径
     * @param {number} radiusY - 縦方向の半径
     */
    function drawEye(x, y, radiusX, radiusY) {
        ctx.beginPath();
        ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#333';
        ctx.fill();
    }

    /**
     * 眉毛を描画するヘルパー関数
     * @param {number} x - 中心のX座標
     * @param {number} y - 中心のY座標
     * @param {number} width - 幅
     * @param {number} height - 高さ
     * @param {number} rotation - 回転角度 (ラジアン)
     */
    function drawEyebrow(x, y, width, height, rotation) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.beginPath();
        ctx.rect(-width / 2, -height / 2, width, height);
        ctx.fillStyle = '#333';
        ctx.fill();
        ctx.restore();
    }


    // イベントリスナーの設定
    energySlider.addEventListener('input', drawFace);
    stressSlider.addEventListener('input', drawFace);
    sleepinessSlider.addEventListener('input', drawFace);

    // クリップボードにコピーボタンの処理
    copyButton.addEventListener('click', () => {
        canvas.toBlob(async (blob) => {
            if (!blob) {
                console.error('Canvas to Blob conversion failed.');
                messageDiv.textContent = 'コピーに失敗しました。';
                setTimeout(() => { messageDiv.textContent = ''; }, 3000);
                return;
            }
            try {
                // ClipboardItemを作成してクリップボードに書き込む
                await navigator.clipboard.write([
                    new ClipboardItem({ 'image/png': blob })
                ]);
                messageDiv.textContent = 'クリップボードにコピーしました！';
                setTimeout(() => { messageDiv.textContent = ''; }, 3000);
            } catch (error) {
                console.error('Failed to copy image to clipboard:', error);
                messageDiv.textContent = 'コピーに失敗しました。';
                setTimeout(() => { messageDiv.textContent = ''; }, 3000);
            }
        }, 'image/png');
    });

    // 初期描画
    drawFace();
});

