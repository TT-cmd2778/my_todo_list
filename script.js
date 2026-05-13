const input = document.getElementById('todoInput');
const deadlineInput = document.getElementById('deadlineInput');
const imageInput = document.getElementById('imageInput');
const wallImageInput = document.getElementById('wallImageInput');
const addBtn = document.getElementById('addBtn');
const list = document.getElementById('todoList');
const priorityBtns = document.querySelectorAll('.priority-btn');
const wallBtns = document.querySelectorAll('.wall-btn');
const blurSlider = document.getElementById('blurSlider');
const cardAlphaSlider = document.getElementById('cardAlphaSlider');

let currentPriority = 'medium';
let selectedImage = null;

// 初始化读取本地存储
let saveBg = localStorage.getItem('wallpaper') || 'bg1';
let customWall = localStorage.getItem('customWallpaper');
let saveBlur = localStorage.getItem('wallBlur') || 8;
let saveCardAlpha = localStorage.getItem('cardAlpha') || 85;

// 初始化背景
if (customWall) {
    document.getElementById('bg-blur').style.backgroundColor = 'transparent';
    document.getElementById('bg-blur').style.backgroundImage = `url(${customWall})`;
} else {
    document.getElementById('bg-blur').style.backgroundImage = '';
    document.getElementById('bg-blur').style.backgroundColor = getBgColor(saveBg);
}

// 初始化模糊值
document.getElementById('bg-blur').style.filter = `blur(${saveBlur}px)`;
blurSlider.value = saveBlur;

// 初始化卡片透明度
cardAlphaSlider.value = saveCardAlpha;
setCardAlpha(saveCardAlpha);

// 预设背景色对应
function getBgColor(bgName) {
    const colors = {
        bg1: '#121212',
        bg2: '#1a1a1a',
        bg3: '#0f172a',
        bg4: '#18181b'
    };
    return colors[bgName] || '#121212';
}

// 预设壁纸切换
wallBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        let bgName = btn.dataset.bg;
        localStorage.removeItem('customWallpaper');
        localStorage.setItem('wallpaper', bgName);
        
        document.getElementById('bg-blur').style.backgroundImage = '';
        document.getElementById('bg-blur').style.backgroundColor = getBgColor(bgName);
    });
});

// 上传自定义壁纸
wallImageInput.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
        const imgUrl = ev.target.result;
        localStorage.setItem('customWallpaper', imgUrl);
        
        document.getElementById('bg-blur').style.backgroundColor = 'transparent';
        document.getElementById('bg-blur').style.backgroundImage = `url(${imgUrl})`;
    };
    reader.readAsDataURL(file);
});

// 壁纸模糊调节
blurSlider.addEventListener('input', () => {
    let val = blurSlider.value;
    document.getElementById('bg-blur').style.filter = `blur(${val}px)`;
    localStorage.setItem('wallBlur', val);
});

// 任务卡片透明度调节
cardAlphaSlider.addEventListener('input', () => {
    let val = cardAlphaSlider.value;
    setCardAlpha(val);
    localStorage.setItem('cardAlpha', val);
});

function setCardAlpha(percent) {
    let alpha = percent / 100;
    document.querySelectorAll('.todo-item').forEach(item => {
        item.style.background = `rgba(30, 30, 30, ${alpha})`;
    });
}

// 一键恢复默认壁纸
document.getElementById('resetWall').addEventListener('click', () => {
    localStorage.removeItem('customWallpaper');
    localStorage.setItem('wallpaper', 'bg1');
    document.getElementById('bg-blur').style.backgroundImage = '';
    document.getElementById('bg-blur').style.backgroundColor = getBgColor('bg1');
});

// 优先级切换
priorityBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        priorityBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentPriority = btn.dataset.priority;
    });
});

// 任务图片上传
imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            selectedImage = event.target.result;
        };
        reader.readAsDataURL(file);
    }
});

// 添加任务
addBtn.addEventListener('click', () => {
    const val = input.value.trim();
    const deadline = deadlineInput.value;
    if (!val) return;

    todoArr.push({
        id: Date.now(),
        text: val,
        deadline: deadline,
        priority: currentPriority,
        image: selectedImage,
        done: false
    });

    input.value = '';
    deadlineInput.value = '';
    imageInput.value = '';
    selectedImage = null;

    saveAndRender();
});

// 回车添加
input.addEventListener('keydown', e => {
    if (e.key === 'Enter') addBtn.click();
});

// 读取任务
let todoArr = JSON.parse(localStorage.getItem('todoList')) || [];
renderTodo();

// 渲染任务
function renderTodo() {
    list.innerHTML = '';
    todoArr.forEach(item => {
        const li = document.createElement('li');
        li.className = `todo-item ${item.priority} ${item.done ? 'done' : ''}`;
        
        let imageHtml = '';
        if (item.image) {
            imageHtml = `<img src="${item.image}" class="todo-image" onclick="openImg(this.src)">`
        }

        li.innerHTML = `
            ${imageHtml}
            <div class="todo-content">
                <span class="todo-text">${item.text}</span>
                ${item.deadline ? `<span class="todo-deadline">截止时间：${item.deadline}</span>` : ''}
                <button class="btn-del">删除</button>
            </div>
        `;

        li.querySelector('.todo-text').addEventListener('click', () => {
            item.done = !item.done;
            saveAndRender();
        });

        li.querySelector('.btn-del').addEventListener('click', () => {
            todoArr = todoArr.filter(t => t.id !== item.id);
            saveAndRender();
        });

        list.appendChild(li);
    });

    // 重新应用透明度
    setCardAlpha(localStorage.getItem('cardAlpha') || 85);
}

// 保存任务
function saveAndRender() {
    localStorage.setItem('todoList', JSON.stringify(todoArr));
    renderTodo();
}
// 图片放大弹窗功能
const imgModal = document.getElementById('imgModal');
const modalImg = document.getElementById('modalImg');

// 打开大图
function openImg(src){
    modalImg.src = src;
    imgModal.style.display = 'flex'; // 用JS控制显示并居中
}

// 点击遮罩关闭大图
imgModal.addEventListener('click', () => {
    imgModal.style.display = 'none';
    modalImg.src = ''; // 清空图片，防止下次打开异常
});