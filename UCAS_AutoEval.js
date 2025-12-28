// ==UserScript==
// @name         UCAS 国科大评教
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  自动区分教师/课程评估，支持自定义分数、是否覆盖评论
// @author       licy
// @match        *://sep.ucas.ac.cn/*
// @match        *://jwxk.ucas.ac.cn/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';
    // 可以在此预设你的评语
    var teacherComments = [
        "老师备课充分，讲课条理清晰，重点突出，对学生非常有耐心，非常喜欢这位老师。",
        "老师治学严谨，教学态度端正，能够很好地启发学生思考，暂时没有改进建议。"
    ];
    var courseComments = [
        "这门课程的内容设置非常合理，理论联系实际，参考资料丰富，收获很大。",
        "课程难度适中，知识体系完善，不仅学到了基础知识，也了解了前沿动态。",
        "两小时。",
        "对此学科充满好奇，希望能通过这门课建立起专业的知识体系。",
        "坚持每课必到，听讲专注，能保质保量完成各项课堂任务。",
    ];
    var currentUrl = window.location.href;
    var targetComments = [];
    var modeName = "";
    var themeColor = "";

    if (currentUrl.indexOf("/evaluate/evaluateTeacher") !== -1) {
        modeName = "UCAS教师评估";
        targetComments = teacherComments;
        themeColor = "#ea4c89"; // 粉色
    } else if (currentUrl.indexOf("/evaluate/evaluateCourse") !== -1) {
        modeName = "UCAS课程评估";
        targetComments = courseComments;
        themeColor = "#00a6ff"; // 蓝色
    } else {
        return;
    }
    var panel = document.createElement("div");
    panel.style.position = "fixed";
    panel.style.top = "150px";
    panel.style.right = "20px";
    panel.style.zIndex = "9999";
    panel.style.padding = "15px";
    panel.style.backgroundColor = "white";
    panel.style.border = "2px solid " + themeColor;
    panel.style.borderRadius = "8px";
    panel.style.boxShadow = "0 4px 10px rgba(0,0,0,0.2)";
    panel.style.fontSize = "14px";
    panel.style.width = "200px";

    // 标题
    var title = document.createElement("div");
    title.innerText = modeName;
    title.style.fontWeight = "bold";
    title.style.color = themeColor;
    title.style.marginBottom = "10px";
    title.style.textAlign = "center";
    panel.appendChild(title);

    // 选项1：分数选择
    var scoreContainer = document.createElement("div");
    scoreContainer.style.marginBottom = "8px";

    var scoreLabel = document.createElement("label");
    scoreLabel.innerText = "打分：";
    scoreContainer.appendChild(scoreLabel);

    var scoreSelect = document.createElement("select");
    [5, 4, 3, 2, 1].forEach(function(s) {
        var opt = document.createElement("option");
        opt.value = s;
        opt.innerText = s + " 分";
        scoreSelect.appendChild(opt);
    });
    scoreSelect.style.width = "60px";
    scoreContainer.appendChild(scoreSelect);
    panel.appendChild(scoreContainer);

    // 选项2：是否覆盖评论
    var overwriteContainer = document.createElement("div");
    overwriteContainer.style.marginBottom = "10px";

    var overwriteCheck = document.createElement("input");
    overwriteCheck.type = "checkbox";
    overwriteCheck.id = "overwrite_chk";
    overwriteCheck.style.verticalAlign = "middle";

    var overwriteLabel = document.createElement("label");
    overwriteLabel.innerText = " 覆盖已有评语";
    overwriteLabel.htmlFor = "overwrite_chk";
    overwriteLabel.style.verticalAlign = "middle";
    overwriteLabel.style.cursor = "pointer";

    overwriteContainer.appendChild(overwriteCheck);
    overwriteContainer.appendChild(overwriteLabel);
    panel.appendChild(overwriteContainer);

    // 按钮
    var btn = document.createElement("button");
    btn.innerHTML = "执行一键填充";
    btn.style.width = "100%";
    btn.style.padding = "8px";
    btn.style.backgroundColor = themeColor;
    btn.style.color = "white";
    btn.style.border = "none";
    btn.style.borderRadius = "4px";
    btn.style.cursor = "pointer";
    btn.style.fontWeight = "bold";

    panel.appendChild(btn);
    document.body.appendChild(panel);

    btn.onclick = function() {
        // 获取设置
        var targetScore = scoreSelect.value; // 获取选择的分数 (1-5)
        var doOverwrite = overwriteCheck.checked; // 获取是否覆盖 (true/false)

        // 根据选择的分数查找单选框
        var radios = document.querySelectorAll('input[type="radio"][value="' + targetScore + '"]');
        for (var i = 0; i < radios.length; i++) {
            radios[i].checked = true;
        }

        var textareas = document.querySelectorAll('textarea');

        for (var j = 0; j < textareas.length; j++) {
            // 逻辑：如果开启了覆盖模式(doOverwrite为true)，或者当前框是空的，则执行填充
            if (doOverwrite || textareas[j].value.trim() === "") {
                var comment = targetComments[j % targetComments.length];
                textareas[j].value = comment;
                // 触发输入事件（防止网页检测不到输入）
                textareas[j].dispatchEvent(new Event('input'));
            }
        }


        if (targetComments == courseComments){
            // 处理 ID=1625 的单选框
            var targetById = document.getElementById("1625");
            if (targetById) {
                targetById.checked = true;
                targetById.click(); // 触发点击，确保生效
            }

            // 处理 Name=item_1630 的复选框 (全选)
            var checkboxes = document.querySelectorAll('input[name="item_1630"]');
            for (var x = 0; x < checkboxes.length; x++) {
                checkboxes[x].checked = true;
            }
        }

        // 提示完成
        setTimeout(function() {
            alert("已执行操作：\n1. 评分已设为 " + targetScore + " 分\n2. 评语已填充 (覆盖模式: " + (doOverwrite ? "开" : "关") + ")\n\n请手动输入验证码保存！");
        }, 100);

        var captchaInput = document.getElementById("adminValidateCode");
        if (captchaInput) {

            captchaInput.scrollIntoView({ behavior: "smooth", block: "center" });

            captchaInput.focus();
        } else {

            window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        }
    };

})();