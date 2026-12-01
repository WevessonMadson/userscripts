
// ==UserScript==
// @name         Zonki - interações automáticas
// @namespace    http://tampermonkey.net/
// @version      1.1.1
// @description  Ferramenta para automação de mensagens de atendimento no Zonki.
// @match        *://app.zonki.io/*
// @updateURL    https://https://raw.githubusercontent.com/WevessonMadson/userscripts/refs/heads/main/int-auto.js
// @downloadURL  https://https://raw.githubusercontent.com/WevessonMadson/userscripts/refs/heads/main/int-auto.js
// ==/UserScript==

(function() {
    'use strict';

    let reconhecimentoVoz = null;
    let gravandoVoz = false;

    // =========================
    // CONFIG / CONSTANTES
    // =========================

    const menuPrincipal = "1- Inicio conversa\n2- Fim conversa\n3- Transferir\n4- Acesso ISL\n5- MENU Célula";
    const menuCelulas = "1- PDV\n2- ADM\n3- FISCAL\n4- CONSISTÊNCIA\n5- SERVIÇOS";
    const servicosMenu = "1- sair dos VRMaster\n2- podem usar os VR Master\n3- Atualizar PDVs\n4- Não atualizar os PDVs\n5- Configurar VR Mobile\n6-PIX cadastrado";

    // =========================
    // INIT / EVENTOS
    // =========================

    document.addEventListener('keydown', function(e) {
        if (e.altKey && (e.key === 'i' || e.key === 'I')) {
            e.preventDefault();
            e.stopPropagation();
            main();
        }
    });

    // =========================
    // FLUXO PRINCIPAL
    // =========================

    function main() {
        const respostaMenu = exibeMenu(menuPrincipal);

        switch(respostaMenu) {
            case "1": inicioAtendimento(); break;
            case "2": finalAtendimento(); break;
            case "3": transferirAtendimento(); break;
            case "4": acessoISL(); break;
            case "5": exibeMenuCelulas(); break;
        }
    }

    // =========================
    // MENUS
    // =========================

    function exibeMenu(infoMenu) {
        return prompt(`SELECIONE A OPÇÃO:\n${infoMenu}`);
    }

    function exibeMenuCelulas() {
        const respostaMenu = exibeMenu(menuCelulas);

        switch(respostaMenu) {
            case "1":
            case "2":
            case "3":
            case "4":
                emDesenvolvimento();
                break;
            case "5": atualizacaoMenu(); break;
        }
    }

    // =========================
    // AÇÕES DOS MENUS
    // =========================

    function inicioAtendimento() {
        const resposta = prompt("1- completo\n2- só saudação");
        const hora = horaAtual();

        const saudacao = hora < 12
            ? "Bom dia!"
            : hora < 18
                ? "Boa tarde!"
                : "Boa noite!";

        switch(resposta) {
            case "1":
                escreveMensagem(`${saudacao}\nTudo bem?\nPor favor, me informa seu nome e telefone para caso de inatividade no chat.`);
                break;

            case "2":
                escreveMensagem(`${saudacao}\nTudo bem?`);
                break;
        }
    }

    function finalAtendimento() {
        const opcao = prompt("1- simples\n2- Com pedido de avaliacao");

        if (!opcao) return;

        const hora = horaAtual();
        const diaSemana = diaSemanaAtual();

        const periodo = hora < 12
            ? "um dia abençoado."
            : `uma ${hora < 18 ? "tarde" : "noite"} abençoada.`;

        const tipoSemana = (diaSemana >= 1 && diaSemana <= 3)
            ? "uma semana abençoada"
            : "um final de semana abençoado.";

        const mensagem_avaliacao = `
Você poderia, por gentileza, realizar a avaliação do meu atendimento assim que ele for concluído? Sua opinião é muito importante para o nosso processo de melhoria contínua.

As avaliações são classificadas da seguinte forma:
0 a 7: Insatisfeito com o atendimento 😡
8 a 10: Satisfeito com o atendimento 😀

Caso queira, fique à vontade para deixar um comentário com sugestões, observações ou elogios.`;

        escreveMensagem(`Tenha ${periodo}\nE desejo que você tenha ${tipoSemana}\naté mais 😊 ${opcao == "2" ? "\n\n" + mensagem_avaliacao : ""}`);
    }

    function transferirAtendimento() {
        const setores = ["ADM", "FISCAL", "PDV", "SERVIÇOS", "TRIBUTAÇÃO MATRIZ", "Consistência"];

        const contatoInformado = prompt("INFORMA O CONTATO DO CLIENTE.\nExemplo: Nome - telefone");

        if (contatoInformado === null) return;

        const contato = contatoInformado.replace("\n", " - ");

        const setor = Number(prompt("SELECIONE O SETOR:\n1- ADM\n2- FISCAL\n3- PDV\n4- SERVIÇOS\n5- TRIBUTAÇÃO MATRIZ\n6- Consistência")) - 1;

        if (setores[setor]) {
            escreveMensagem(`@${setores[setor]}:\n\nContato: ${contato && contato.length > 8 ? contato : ''}`);
        }
    }

    function acessoISL() {
        const isl = prompt("COLA O ISL AQUI");

        if(!isl) return;

        const computador = prompt("1- para servidor de APLICAÇÕES\n2- para servidor de BANCO\n3- para service MANAGER\n4- para PDV\n5- para computador qualquer");

        if(!computador) return;

        const linkIsl = "Se não tiver o ISL, pode baixar o ISL através do link: https://account.islonline.net/start/ISLLightClient";

        const mensagens = {
            "1": ["SERVIDOR DE APLICAÇÕES (onde fica o concentrador)", "SERVIDORES DE APLICAÇÕES (onde ficam os concentradores)"],
            "2": ["SERVIDOR DE BANCO DE DADOS", "SERVIDORES DE BANCO DE DADOS"],
            "3": ["SERVICE MANAGER", "SERVICE MANAGERS"],
            "4": ["PDV", "PDVs"],
            "5": ["COMPUTADOR", "COMPUTADORES"]
        };

        if (!mensagens[computador]) return;

        if(isl.includes(",")) {
            escreveMensagem(`ISLs:\n ${isl.replaceAll(",", "\n")}\ncoloca estes códigos ISLs nos ${mensagens[computador][1]}\n${linkIsl}`);
        } else {
            escreveMensagem(`ISL: ${isl}\ncoloca este código ISL no ${mensagens[computador][0]}\n${linkIsl}`);
        }
    }

    function atualizacaoMenu() {
        const respostaMenu = exibeMenu(servicosMenu);

        const mensagens = {
            "1": "Pede para todos sairem dos VR Master\nE, assim que sairem, me avisa, por favor",
            "2": "Pronto, atualizou. Já podem usar os VR Master.",
            "3": "agora, por favor, atualiza os pdvs com a função 138 na tela de CAIXA LIVRE ou CAIXA FECHADO ou FECHADO PARCIAL",
            "4": "Obs.: NÃO PRECISA atualizar os pdvs.",
            "5": "Agora, pode configurar o IP e PORTA no VR MOBILE\nVai em configurações no app, e coloca:\nIP: {IP}\nPORTA: {PORTA}\ne clica no botão: TESTAR CONEXÃO",
            "6": "Em até 20 minutos passará este PIX nos pdvs; normalmente é imediato, por isso já pode testar, por favor",
        };

        if (mensagens[respostaMenu]) {
            if (respostaMenu == "5") {
                const ip = exibeMenu("Informe o IP");

                if (ip === null) return;

                let porta = exibeMenu("Informe a porta (ex. 9016)");

                if (porta === null) return;

                porta = porta.trim() == "" ? "9016" : porta;

                escreveMensagem(mensagens[respostaMenu].replace("{IP}", ip).replace("{PORTA}", porta));
            } else {
                escreveMensagem(mensagens[respostaMenu]);
            }
        }
    }

    // =========================
    // HELPERS DE DATA/HORA
    // =========================

    function horaAtual() {
        const agora = new Date();

        const horaBrasilia = new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            hour: '2-digit',
            hour12: false
        }).format(agora);

        return Number(horaBrasilia);
    }

    function diaSemanaAtual() {
        const agora = new Date();

        const dia = new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            weekday: 'short'
        }).format(agora);

        const mapa = {
            dom: 0,
            seg: 1,
            ter: 2,
            qua: 3,
            qui: 4,
            sex: 5,
            sáb: 6
        };

        return mapa[dia.toLowerCase().replace(".", "")];
    }

    function emDesenvolvimento() {
        alert("Esse Menu ainda está em desenvolvimento");
    }

    // =========================
    // ÁREA DE TRANSFERÊNCIA
    // =========================

    async function escreveMensagem(mensagem) {
        try {
            // Método principal: Clipboard API
            await navigator.clipboard.writeText(mensagem);

            console.log("[Zonki] Mensagem copiada para a área de transferência.");

            alert("Mensagem copiada com sucesso!\n\nAgora é só pressionar Ctrl + V no chat.");

        } catch (erro) {
            console.warn("[Zonki] Clipboard API falhou. Tentando método alternativo...", erro);

            // Método alternativo
            const campoTemporario = document.createElement("textarea");

            campoTemporario.value = mensagem;
            campoTemporario.style.position = "fixed";
            campoTemporario.style.opacity = "0";
            campoTemporario.style.left = "-9999px";

            document.body.appendChild(campoTemporario);

            campoTemporario.focus();
            campoTemporario.select();

            const sucesso = document.execCommand("copy");

            document.body.removeChild(campoTemporario);

            if (sucesso) {
                alert("Mensagem copiada com sucesso!\n\nAgora é só pressionar Ctrl + V no chat.");
            } else {
                alert("Não foi possível copiar a mensagem automaticamente.");
            }
        }
    }

})();
