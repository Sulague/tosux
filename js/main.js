// 全局变量
let currentPage = 0;
const totalPages = 9; // 8页回忆 + 1页祝福
let scratchedCards = []; // 已刮过的卡片索引
let isInScratchGame = false; // 是否在刮刮乐游戏中
let currentScratchCard = null; // 当前刮的卡片
let scratchCanvas = null;
let scratchCtx = null;
let isScratching = false;

// 播放BGM
function playBGM() {
    const bgm = document.getElementById('bgm');
    if (bgm) {
        bgm.play().catch(() => {
            console.log('BGM autoplay prevented by browser');
        });
    }
}

// 密码验证
// 刮刮乐游戏函数
function enterScratchGame() {
    scratchedCards = [];
    isInScratchGame = true;
    document.getElementById('choicePage').style.display = 'none';
    document.getElementById('scratchGame').style.display = 'flex';
    document.getElementById('scratchedCount').textContent = '0';
    initNextScratchCard();
}

function initNextScratchCard() {
    const cards = CONFIG.scratchCards;
    const availableCards = cards.filter((_, i) => !scratchedCards.includes(i));

    if (availableCards.length === 0) {
        document.getElementById('scratchContent').textContent = '喔唷，没了，别看了，可以退出游戏了哈';
        document.getElementById('scratchCanvas').style.display = 'none';
        document.getElementById('nextScratchBtn').style.display = 'none';
        return;
    }

    const randomIndex = Math.floor(Math.random() * availableCards.length);
    const selectedCard = availableCards[randomIndex];
    const originalIndex = cards.findIndex(c => c.content === selectedCard.content);
    currentScratchCard = { card: selectedCard, index: originalIndex };

    document.getElementById('scratchContent').textContent = selectedCard.content;
    document.getElementById('nextScratchBtn').style.display = 'block';

    initScratchCanvas();
}

function initScratchCanvas() {
    scratchCanvas = document.getElementById('scratchCanvas');
    scratchCtx = scratchCanvas.getContext('2d');

    const card = document.querySelector('.scratch-card');
    const rect = card.getBoundingClientRect();

    scratchCanvas.width = rect.width || 300;
    scratchCanvas.height = rect.height || 150;
    scratchCanvas.style.display = 'block';

    const gradient = scratchCtx.createLinearGradient(0, 0, scratchCanvas.width, scratchCanvas.height);
    gradient.addColorStop(0, '#ffd700');
    gradient.addColorStop(0.5, '#ffb347');
    gradient.addColorStop(1, '#ff8c00');

    scratchCtx.fillStyle = gradient;
    scratchCtx.fillRect(0, 0, scratchCanvas.width, scratchCanvas.height);

    scratchCtx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    scratchCtx.font = 'bold 20px Arial';
    scratchCtx.textAlign = 'center';
    scratchCtx.textBaseline = 'middle';
    scratchCtx.fillText('刮一刮', scratchCanvas.width / 2, scratchCanvas.height / 2);

    scratchCanvas.onmousedown = startScratch;
    scratchCanvas.onmousemove = scratch;
    scratchCanvas.onmouseup = stopScratch;
    scratchCanvas.onmouseleave = stopScratch;

    scratchCanvas.ontouchstart = startScratch;
    scratchCanvas.ontouchmove = scratch;
    scratchCanvas.ontouchend = stopScratch;
}

function startScratch(e) {
    isScratching = true;
    scratch(e);
}

function scratch(e) {
    if (!isScratching) return;

    e.preventDefault();

    const rect = scratchCanvas.getBoundingClientRect();
    let x, y;

    if (e.touches) {
        x = e.touches[0].clientX - rect.left;
        y = e.touches[0].clientY - rect.top;
    } else {
        x = e.clientX - rect.left;
        y = e.clientY - rect.top;
    }

    scratchCtx.globalCompositeOperation = 'destination-out';
    scratchCtx.beginPath();
    scratchCtx.arc(x, y, 25, 0, Math.PI * 2);
    scratchCtx.fill();
}

function stopScratch() {
    isScratching = false;
}

function nextScratchCard() {
    if (currentScratchCard) {
        scratchedCards.push(currentScratchCard.index);
        document.getElementById('scratchedCount').textContent = scratchedCards.length;
    }
    initNextScratchCard();
}

function tryExitScratchGame() {
    const cards = CONFIG.scratchCards;
    const availableCards = cards.filter((_, i) => !scratchedCards.includes(i));

    if (availableCards.length > 0) {
        document.getElementById('exitConfirmModal').style.display = 'flex';
    } else {
        confirmExitScratchGame();
    }
}

function continueScratch() {
    document.getElementById('exitConfirmModal').style.display = 'none';
}

function confirmExitScratchGame() {
    document.getElementById('exitConfirmModal').style.display = 'none';
    isInScratchGame = false;
    document.getElementById('scratchGame').style.display = 'none';
    document.getElementById('choicePage').style.display = 'flex';
}

function exitScratchGame() {
    isInScratchGame = false;
    document.getElementById('scratchGame').style.display = 'none';
    document.getElementById('choicePage').style.display = 'flex';
}

function checkPassword() {
    const input = document.getElementById('passwordInput').value;
    const errorMsg = document.getElementById('errorMessage');

    if (CONFIG.passwords.includes(input)) {
        document.getElementById('passwordPage').style.display = 'none';
        document.getElementById('mainContent').style.display = 'block';
        playBGM();
    } else {
        errorMsg.style.display = 'block';
        setTimeout(() => {
            errorMsg.style.display = 'none';
        }, 2000);
    }
}

// 页面切换
function nextPage() {
    if (currentPage < totalPages - 1) {
        goToPage(currentPage + 1);
    }
}

function prevPage() {
    if (currentPage > 0) {
        goToPage(currentPage - 1);
    }
}

function goToPage(pageNum) {
    const pages = document.querySelectorAll('.page');
    const dots = document.querySelectorAll('.indicator-dot');

    pages[currentPage].classList.remove('active');
    pages[currentPage].classList.add('prev');
    dots[currentPage].classList.remove('active');

    currentPage = pageNum;

    pages[currentPage].classList.add('active');
    pages[currentPage].classList.remove('prev');
    dots[currentPage].classList.add('active');

    updateNavButtons();
}

function updateNavButtons() {
    document.getElementById('prevBtn').disabled = currentPage === 0;
    document.getElementById('nextBtn').disabled = currentPage === totalPages - 1;
}

// 开始祝福动画
function startBlessing() {
    document.getElementById('mainContent').style.display = 'none';
    document.getElementById('choicePage').style.display = 'flex';
}

// 从选择页面进入爱心动画
function goToHeartAnimation() {
    document.getElementById('choicePage').style.display = 'none';
    document.getElementById('blessingContainer').style.display = 'block';
    createHeartAnimation();
}

// 创建爱心形状的气泡动画 - 更慢更紧凑版
function createHeartAnimation() {
    const container = document.getElementById('heartAnimation');
    container.innerHTML = '';
    const blessings = CONFIG.heartBlessings;

    // 大幅增加爱心点数量，让爱心非常紧凑饱满
    const totalPoints = Math.min(120, blessings.length);
    const heartPoints = generateHeartPoints(totalPoints);

    // 爱心颜色 - 深粉色
    const heartColor = 'rgba(239, 68, 107, 0.95)';

    // 拉长形成时间（间隔80ms）
    heartPoints.forEach((point, index) => {
        setTimeout(() => {
            const bubble = document.createElement('div');
            bubble.className = 'chat-bubble heart-bubble';
            bubble.textContent = blessings[index % blessings.length];
            bubble.style.left = `${point.x}%`;
            bubble.style.top = `${point.y}%`;
            bubble.style.animationDelay = '0s';
            bubble.style.backgroundColor = heartColor;
            bubble.style.color = '#fff';
            bubble.style.fontSize = '0.9rem';
            bubble.style.padding = '6px 12px';
            bubble.style.borderRadius = '8px';
            bubble.style.margin = '1px';
            container.appendChild(bubble);
        }, index * 80); // 拉长到80ms间隔
    });

    // 爱心形成完毕后：暂停1秒 -> 模糊闪烁两下 -> 一次性消散 -> 启动全屏效果
    const totalFormTime = heartPoints.length * 80;

    setTimeout(() => {
        // 暂停1秒后开始模糊闪烁
        const bubbles = container.querySelectorAll('.chat-bubble');

        // 第一次模糊闪烁
        bubbles.forEach((bubble, index) => {
            setTimeout(() => {
                bubble.style.transition = 'all 0.15s ease';
                bubble.style.filter = 'blur(8px)';
            }, index * 10);
        });

        setTimeout(() => {
            // 恢复清晰
            bubbles.forEach((bubble, index) => {
                setTimeout(() => {
                    bubble.style.filter = 'blur(0)';
                }, index * 10);
            });
        }, 200);

        setTimeout(() => {
            // 第二次模糊闪烁
            bubbles.forEach((bubble, index) => {
                setTimeout(() => {
                    bubble.style.filter = 'blur(8px)';
                }, index * 10);
            });
        }, 400);

        setTimeout(() => {
            // 恢复清晰
            bubbles.forEach((bubble, index) => {
                setTimeout(() => {
                    bubble.style.filter = 'blur(0)';
                }, index * 10);
            });
        }, 600);

        // 一次性全部消散
        setTimeout(() => {
            bubbles.forEach((bubble) => {
                bubble.style.transition = 'all 0.4s ease-out';
                bubble.style.opacity = '0';
                bubble.style.transform = 'scale(0.5)';
            });

            // 消散完成后启动全屏效果
            setTimeout(() => {
                container.innerHTML = '';
                createFullscreenMessages();
            }, 500);
        }, 1000); // 从闪烁开始到消散的总时间
    }, totalFormTime + 1000); // 暂停1秒
}

// 生成爱心形状的坐标点 - 更大版本，适合iOS手机查看
function generateHeartPoints(count) {
    const points = [];
    const centerX = 50;
    const centerY = 52;
    const scale = 42; // 更大的缩放，爱心更大更饱满，适合手机

    // 生成爱心点，使用心形参数方程
    for (let i = 0; i < count; i++) {
        const t = (i / count) * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const px = centerX + x * (scale / 20);
        const py = centerY - y * (scale / 20);
        // 适当偏移，让爱心更饱满
        const offsetX = (Math.random() - 0.5) * 1.5;
        const offsetY = (Math.random() - 0.5) * 1.5;
        points.push({ x: px + offsetX, y: py + offsetY });
    }

    return points;
}

// 创建全屏消息效果
function createFullscreenMessages() {
    const container = document.getElementById('fullscreenMessages');
    const blessings = CONFIG.fullscreenBlessings;

    container.innerHTML = '';
    container.classList.add('show');

    // 增加消息数量，铺满整个屏幕
    const totalMessages = 800;
    const allBlessings = [];
    for (let i = 0; i < totalMessages; i++) {
        allBlessings.push(blessings[i % blessings.length]);
    }

    // 随机打乱顺序
    const shuffledBlessings = allBlessings.sort(() => Math.random() - 0.5);

    // 深色系颜色，更庄重严肃
    const colors = [
        'rgba(185, 28, 28, 0.9)', 'rgba(220, 38, 38, 0.9)', 'rgba(153, 27, 27, 0.9)',
        'rgba(146, 64, 14, 0.9)', 'rgba(217, 119, 6, 0.9)', 'rgba(194, 65, 12, 0.9)',
        'rgba(133, 77, 14, 0.9)', 'rgba(202, 138, 4, 0.9)', 'rgba(168, 85, 24, 0.9)',
        'rgba(6, 78, 27, 0.9)', 'rgba(22, 101, 52, 0.9)', 'rgba(14, 65, 36, 0.9)',
        'rgba(8, 83, 97, 0.9)', 'rgba(13, 110, 139, 0.9)', 'rgba(6, 68, 79, 0.9)',
        'rgba(28, 40, 128, 0.9)', 'rgba(30, 64, 175, 0.9)', 'rgba(19, 39, 88, 0.9)',
        'rgba(64, 21, 110, 0.9)', 'rgba(91, 33, 182, 0.9)', 'rgba(55, 21, 94, 0.9)',
        'rgba(131, 24, 67, 0.9)', 'rgba(168, 15, 95, 0.9)', 'rgba(99, 16, 54, 0.9)'
    ];

    // 更慢的节奏，每个气泡间隔增加50ms
    let maxDelay = 0;
    shuffledBlessings.forEach((blessing, index) => {
        // 增加0.05s延迟
        const burstDelay = Math.floor(index / 8) * 170; // 120 + 50
        const withinBurstDelay = (index % 8) * 75; // 25 + 50
        const delay = burstDelay + withinBurstDelay;
        maxDelay = Math.max(maxDelay, delay);

        setTimeout(() => {
            const message = document.createElement('div');
            message.className = 'message-item';
            message.textContent = blessing;
            message.style.left = `${Math.random() * 98}%`;
            message.style.top = `${Math.random() * 98}%`;
            message.style.animationDelay = `${Math.random() * 0.1}s`;
            message.style.fontSize = `${0.55 + Math.random() * 0.45}rem`;
            message.style.padding = `${4 + Math.random() * 6}px ${8 + Math.random() * 10}px`;
            message.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            message.style.color = '#fff';
            message.style.borderRadius = '6px';
            container.appendChild(message);
        }, delay);
    });

    // 显示点击提示（只有文字，无气泡）
    setTimeout(() => {
        const clickHint = document.getElementById('clickHint');
        const blessingContainer = document.getElementById('blessingContainer');

        clickHint.style.display = 'block';

        // 先移除旧的事件监听器，避免重复绑定
        blessingContainer.removeEventListener('click', goToCake);

        // 添加点击事件
        blessingContainer.addEventListener('click', goToCake);

        // 确保可以通过键盘空格键进入蛋糕页面
        const handleKeydown = (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                goToCake();
            }
        };
        document.addEventListener('keydown', handleKeydown);

        // 将键盘事件处理函数保存，以便后续移除
        blessingContainer.dataset.keydownHandler = handleKeydown.toString();
    }, maxDelay + 1800);
}

// 进入蛋糕动画页面
function goToCake() {
    const blessingContainer = document.getElementById('blessingContainer');
    const clickHint = document.getElementById('clickHint');
    const cakeContainer = document.getElementById('cakeContainer');

    // 移除事件监听器
    blessingContainer.removeEventListener('click', goToCake);

    // 移除键盘事件监听
    const keydownHandler = (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            goToCake();
        }
    };
    document.removeEventListener('keydown', keydownHandler);

    // 隐藏祝福容器和提示
    blessingContainer.style.display = 'none';
    clickHint.style.display = 'none';

    // 显示蛋糕容器
    cakeContainer.style.display = 'block';

    // 创建粒子蛋糕
    createParticleCake();
}

// 创建粒子蛋糕效果 - 渐进式动画版本
function createParticleCake() {
    const container = document.getElementById('particlesContainer');
    container.innerHTML = '';

    // ==================== 创建简单的双层蛋糕 ====================
    const cake = createSimpleCake(container);

    // ==================== 创建生日装饰 ====================
    const decorations = createBirthdayDecorations(container);

    // ==================== 创建上下胶卷 ====================
    const filmContainers = createFilmStrips(container);

    // ==================== 渐进式动画序列 ====================
    animateSequence(cake, decorations, filmContainers, container);
}

// 渐进式动画序列
function animateSequence(cake, decorations, filmContainers, container) {
    const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff6b9d', '#9b59b6', '#ff8e72', '#00d4aa'];

    // 步骤1: 初始状态 - 隐藏所有元素
    cake.style.opacity = '0';
    cake.querySelector('.cake-plate').style.transform = 'translateY(200px)';
    cake.querySelector('.cake-layer.bottom-layer').style.transform = 'translateY(200px)';
    cake.querySelector('.cake-layer.top-layer').style.transform = 'translateY(200px)';
    cake.querySelector('.candles-container').style.opacity = '0';
    cake.querySelector('.candles-container').style.transform = 'translateY(-20px)';
    cake.querySelectorAll('.simple-flame').forEach(flame => {
        flame.style.opacity = '0';
        flame.style.transform = 'translateX(-50%) scale(0)';
    });

    decorations.balloons.forEach(balloon => {
        const fromX = (Math.random() > 0.5 ? -1 : 1) * (200 + Math.random() * 200);
        const fromY = (Math.random() > 0.5 ? -1 : 1) * (200 + Math.random() * 200);
        balloon.style.transform = `translate(${fromX}px, ${fromY}px) scale(0)`;
        balloon.style.opacity = '0';
    });

    decorations.stars.forEach(star => {
        star.style.opacity = '0';
        star.style.transform = 'scale(0)';
    });

    decorations.confetti.forEach(c => {
        c.style.opacity = '0';
        c.style.transform = 'translateY(-50px)';
    });

    filmContainers.top.style.opacity = '0';
    filmContainers.top.style.transform = 'translateY(-50px)';
    filmContainers.bottom.style.opacity = '0';
    filmContainers.bottom.style.transform = 'translateY(50px)';

    // 步骤2: 开场烟花
    setTimeout(() => {
        createSingleFirework(container, window.innerWidth / 2, window.innerHeight / 3, colors);
    }, 200);

    // 步骤3: 第二个烟花
    setTimeout(() => {
        createSingleFirework(container, window.innerWidth * 0.3, window.innerHeight * 0.25, colors);
        createSingleFirework(container, window.innerWidth * 0.7, window.innerHeight * 0.2, colors);
    }, 500);

    // 步骤4: 蛋糕盘子上升
    setTimeout(() => {
        cake.style.opacity = '1';
        cake.querySelector('.cake-plate').style.transition = 'transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)';
        cake.querySelector('.cake-plate').style.transform = 'translateY(0)';
    }, 800);

    // 步骤5: 下层蛋糕上升
    setTimeout(() => {
        cake.querySelector('.cake-layer.bottom-layer').style.transition = 'transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1)';
        cake.querySelector('.cake-layer.bottom-layer').style.transform = 'translateY(0)';
    }, 1100);

    // 步骤6: 上层蛋糕上升
    setTimeout(() => {
        cake.querySelector('.cake-layer.top-layer').style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
        cake.querySelector('.cake-layer.top-layer').style.transform = 'translateY(0)';
    }, 1400);

    // 步骤7: 蜡烛出现
    setTimeout(() => {
        cake.querySelector('.candles-container').style.transition = 'all 0.5s ease-out';
        cake.querySelector('.candles-container').style.opacity = '1';
        cake.querySelector('.candles-container').style.transform = 'translateY(0)';
    }, 1700);

    // 步骤8: 蜡烛火焰点燃
    setTimeout(() => {
        cake.querySelectorAll('.simple-flame').forEach((flame, index) => {
            setTimeout(() => {
                flame.style.transition = 'all 0.3s ease-out';
                flame.style.opacity = '1';
                flame.style.transform = 'translateX(-50%) scale(1)';
            }, index * 100);
        });
    }, 2000);

    // 步骤9: 气球从四面八方飞入
    setTimeout(() => {
        decorations.balloons.forEach((balloon, index) => {
            setTimeout(() => {
                balloon.style.transition = `all 1s cubic-bezier(0.34, 1.56, 0.64, 1)`;
                balloon.style.transform = 'translate(0, 0) scale(1)';
                balloon.style.opacity = '1';
            }, index * 150);
        });
    }, 2200);

    // 步骤10: 星星闪烁出现
    setTimeout(() => {
        decorations.stars.forEach((star, index) => {
            setTimeout(() => {
                star.style.transition = 'all 0.5s ease-out';
                star.style.opacity = '1';
                star.style.transform = 'scale(1)';
            }, index * 100);
        });
    }, 2600);

    // 步骤11: 彩片飘落
    setTimeout(() => {
        decorations.confetti.forEach((c, index) => {
            setTimeout(() => {
                c.style.transition = `all 1.5s ease-out`;
                c.style.opacity = 0.6 + Math.random() * 0.4;
                c.style.transform = 'translateY(0)';
            }, index * 50);
        });
    }, 2800);

    // 步骤12: 顶部胶卷出现
    setTimeout(() => {
        filmContainers.top.style.transition = 'all 0.8s ease-out';
        filmContainers.top.style.opacity = '1';
        filmContainers.top.style.transform = 'translateY(0)';
    }, 3000);

    // 步骤13: 底部胶卷出现
    setTimeout(() => {
        filmContainers.bottom.style.transition = 'all 0.8s ease-out';
        filmContainers.bottom.style.opacity = '1';
        filmContainers.bottom.style.transform = 'translateY(0)';
    }, 3300);

    // 步骤14: 持续烟花效果
    setTimeout(() => {
        setInterval(() => {
            const x = Math.random() * window.innerWidth;
            const y = Math.random() * (window.innerHeight * 0.5);
            createSingleFirework(container, x, y, colors);
        }, 2000);
    }, 4000);

    // 步骤15: 艺术字出现（倒数第二个）
    setTimeout(() => {
        const artText = document.querySelector('.birthday-art-text');
        if (artText) {
            artText.style.opacity = '0';
            artText.style.transform = 'translateX(-50%) scale(0.5)';
            artText.style.transition = 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)';
            setTimeout(() => {
                artText.style.opacity = '1';
                artText.style.transform = 'translateX(-50%) scale(1)';
            }, 50);
        }
    }, 4500);

    // 步骤16: 最后的留言出现（最后一个）
    setTimeout(() => {
        const finalMsg = document.querySelector('.final-message');
        if (finalMsg) {
            finalMsg.style.opacity = '0';
            finalMsg.style.transform = 'translateY(-50%) translateX(20px)';
            finalMsg.style.transition = 'all 0.6s ease-out';
            setTimeout(() => {
                finalMsg.style.opacity = '1';
                finalMsg.style.transform = 'translateY(-50%) translateX(0)';
            }, 50);
        }
    }, 5200);
}

// 创建烟花粒子效果
function createFireworks(container) {
    const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff6b9d', '#9b59b6', '#ff8e72', '#00d4aa'];

    // 持续创建烟花
    setInterval(() => {
        const x = Math.random() * window.innerWidth;
        const y = Math.random() * (window.innerHeight * 0.6);
        createSingleFirework(container, x, y, colors);
    }, 800);

    // 初始创建几个烟花
    for (let i = 0; i < 3; i++) {
        setTimeout(() => {
            const x = Math.random() * window.innerWidth;
            const y = Math.random() * (window.innerHeight * 0.5);
            createSingleFirework(container, x, y, colors);
        }, i * 300);
    }
}

// 创建单个烟花
function createSingleFirework(container, x, y, colors) {
    const particleCount = 20 + Math.floor(Math.random() * 15);
    const color = colors[Math.floor(Math.random() * colors.length)];

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'firework-particle';
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        particle.style.backgroundColor = color;
        particle.style.boxShadow = `0 0 6px ${color}, 0 0 12px ${color}`;

        const angle = (i / particleCount) * Math.PI * 2;
        const velocity = 80 + Math.random() * 120;
        const tx = Math.cos(angle) * velocity;
        const ty = Math.sin(angle) * velocity;

        particle.style.setProperty('--tx', `${tx}px`);
        particle.style.setProperty('--ty', `${ty}px`);
        particle.style.animationDelay = `${Math.random() * 0.1}s`;

        container.appendChild(particle);

        // 动画结束后移除粒子
        setTimeout(() => {
            if (particle.parentNode) {
                particle.remove();
            }
        }, 1500);
    }
}

// 创建双层蛋糕结构 - 图片风格
function createSimpleCake(container) {
    // 创建蛋糕容器
    const cake = document.createElement('div');
    cake.className = 'simple-cake';

    // 蜡烛容器（在最上面）
    const candlesContainer = document.createElement('div');
    candlesContainer.className = 'candles-container';

    // 创建6根蜡烛
    for (let i = 0; i < 6; i++) {
        const candle = document.createElement('div');
        candle.className = 'simple-candle';

        const flame = document.createElement('div');
        flame.className = 'simple-flame';

        candle.appendChild(flame);
        candlesContainer.appendChild(candle);
    }

    // 顶层蛋糕 - 巧克力色
    const topLayer = document.createElement('div');
    topLayer.className = 'cake-layer top-layer';

    // 底层蛋糕 - 白色带蓝色波浪
    const bottomLayer = document.createElement('div');
    bottomLayer.className = 'cake-layer bottom-layer';

    // 蛋糕盘子
    const cakePlate = document.createElement('div');
    cakePlate.className = 'cake-plate';

    cake.appendChild(candlesContainer);
    cake.appendChild(topLayer);
    cake.appendChild(bottomLayer);
    cake.appendChild(cakePlate);
    container.appendChild(cake);

    return cake;
}

// 创建生日装饰元素
function createBirthdayDecorations(container) {
    // 气球颜色
    const balloonColors = [
        '#ff6b6b', '#ff8e72', '#ffd93d', '#6bcb77', '#4d96ff', '#9b59b6', '#ff6b9d'
    ];

    const balloons = [];
    const stars = [];
    const confetti = [];

    // 创建气球
    const balloonPositions = [
        { left: '8%', top: '15%', size: '60px', delay: '0s' },
        { left: '90%', top: '20%', size: '50px', delay: '0.5s' },
        { left: '15%', top: '70%', size: '45px', delay: '1s' },
        { left: '85%', top: '75%', size: '55px', delay: '1.5s' },
        { left: '5%', top: '50%', size: '40px', delay: '2s' }
    ];

    balloonPositions.forEach((balloon, index) => {
        const b = document.createElement('div');
        b.className = 'balloon';
        b.style.left = balloon.left;
        b.style.top = balloon.top;
        b.style.width = balloon.size;
        b.style.height = balloon.size;
        b.style.background = `linear-gradient(135deg, ${balloonColors[index % balloonColors.length]} 0%, ${adjustColor(balloonColors[index % balloonColors.length], -30)} 100%)`;
        b.style.animationDelay = balloon.delay;
        container.appendChild(b);
        balloons.push(b);
    });

    // 创建星星
    const starPositions = [
        { left: '10%', top: '10%' },
        { left: '90%', top: '12%' },
        { left: '25%', top: '85%' },
        { left: '75%', top: '88%' },
        { left: '5%', top: '30%' },
        { left: '95%', top: '45%' }
    ];

    starPositions.forEach((pos, index) => {
        const star = document.createElement('div');
        star.className = 'star';
        star.textContent = '★';
        star.style.left = pos.left;
        star.style.top = pos.top;
        star.style.color = ['#ffd700', '#ffec8b', '#fffacd'][index % 3];
        star.style.fontSize = `${16 + Math.random() * 12}px`;
        star.style.animationDelay = `${index * 0.3}s`;
        container.appendChild(star);
        stars.push(star);
    });

    // 创建派对彩片
    for (let i = 0; i < 30; i++) {
        const c = document.createElement('div');
        c.className = 'confetti';
        c.style.left = `${Math.random() * 100}%`;
        c.style.top = `${Math.random() * 100}%`;
        c.style.backgroundColor = balloonColors[Math.floor(Math.random() * balloonColors.length)];
        c.style.transform = `rotate(${Math.random() * 360}deg)`;
        c.style.opacity = 0.6 + Math.random() * 0.4;
        container.appendChild(c);
        confetti.push(c);
    }

    return { balloons, stars, confetti };
}

// 调整颜色亮度
function adjustColor(color, amount) {
    const hex = color.replace('#', '');
    const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
    const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
    const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

// 创建上下胶卷照片效果
function createFilmStrips(container) {
    // 照片URL列表（5张照片循环）
    const photoUrls = [
        'photo/3.jpg',
        'photo/12.jpg',
        'photo/13.jpg',
        'photo/14.jpg',
        'photo/15.jpg',
        'photo/1.jpg',
        'photo/2.jpg',
        'photo/10.jpg',
        'photo/ca.jpg'
    ];

    // 创建顶部胶卷
    const topFilm = createFilmContainer(container, 'top', photoUrls);

    // 创建底部胶卷
    const bottomFilm = createFilmContainer(container, 'bottom', photoUrls);

    return { top: topFilm, bottom: bottomFilm };
}

// 创建单个胶卷容器
function createFilmContainer(container, position, photoUrls) {
    const filmContainer = document.createElement('div');
    filmContainer.className = `film-container ${position}`;

    const filmStrip = document.createElement('div');
    filmStrip.className = 'film-strip';

    // 左侧孔洞
    const leftHoles = document.createElement('div');
    leftHoles.className = 'film-left-holes';
    for (let i = 0; i < 4; i++) {
        const hole = document.createElement('div');
        hole.className = 'film-hole';
        leftHoles.appendChild(hole);
    }
    filmStrip.appendChild(leftHoles);

    // 照片容器
    const filmPhotos = document.createElement('div');
    filmPhotos.className = 'film-photos';

    // 添加照片（复制两次用于无缝循环）
    photoUrls.forEach((url, index) => {
        const img = document.createElement('img');
        img.className = 'film-photo';
        img.src = url;
        img.alt = `Photo ${index + 1}`;
        filmPhotos.appendChild(img);
    });

    // 再次添加以实现无缝循环
    photoUrls.forEach((url, index) => {
        const img = document.createElement('img');
        img.className = 'film-photo';
        img.src = url;
        img.alt = `Photo ${index + 1}`;
        filmPhotos.appendChild(img);
    });

    filmStrip.appendChild(filmPhotos);

    // 右侧孔洞
    const rightHoles = document.createElement('div');
    rightHoles.className = 'film-right-holes';
    for (let i = 0; i < 4; i++) {
        const hole = document.createElement('div');
        hole.className = 'film-hole';
        rightHoles.appendChild(hole);
    }
    filmStrip.appendChild(rightHoles);

    filmContainer.appendChild(filmStrip);
    container.appendChild(filmContainer);

    return filmContainer;
}





// 键盘事件
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && document.getElementById('passwordPage').style.display !== 'none') {
        checkPassword();
    }

    if (document.getElementById('mainContent').style.display === 'block') {
        if (e.key === 'ArrowLeft') {
            prevPage();
        }
        if (e.key === 'ArrowRight') {
            nextPage();
        }
    }
});

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    updateNavButtons();
});
