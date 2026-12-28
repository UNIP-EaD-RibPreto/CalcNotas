const CORTE_POR_ANO = {
    "2022": 6,
    "2023": 7,
};

function obterCorte() {
    const anoIngresso = document.getElementById("anoIngresso").value;
    return CORTE_POR_ANO[anoIngresso] ?? 7;
}

function selecaoItens() {
    const situacaoDisciplina = document.getElementById("situacaoDisciplina").value;
    const tipoDisciplina = document.getElementById("tipoDisciplina").value;
    const anoIngresso = document.getElementById("anoIngresso").value;
    const isRegular = situacaoDisciplina === "regular";

    limparAll();
    ocultarAll();

    // Regras por ano de ingresso
    mostrarSecao("avaliacaoAprendizagem2023", anoIngresso === "2023");
    mostrarSecao("avaliacaoAprendizagem2022", anoIngresso === "2022");

    // Campos e fórmulas conforme tipo de disciplina e situação
    switch (tipoDisciplina) {
        case "teoricaTradicional":
            mostrarSecao("secaoProvas", true);
            mostrarSecao("secaoAva", isRegular);
            mostrarSecao("avaliacaoTeoricasGraduacao", true);
            break;
        case "teoricaTecnologica":
            mostrarSecao("secaoProvas", true);
            mostrarSecao("secaoPims", isRegular);
            mostrarSecao("secaoAva", isRegular);
            mostrarSecao("avaliacaoTeoricasTecnologos", true);
            mostrarSecao("avaliacaoPim", true);
            break;
        case "praticaLaboratorio":
            mostrarSecao("secaoProvas", true);
            mostrarSecao("secaoRelatorios", isRegular);
            mostrarSecao("avaliacaoPraticaLabotarios", true);
            break;
        case "praticaLicenciatura":
            mostrarSecao("secaoRelatorios", true);
            mostrarSecao("secaoRelatoriosLic", true);
            mostrarSecao("secaoChat", isRegular);
            mostrarSecao("avaliacaoPraticaLicenciaturas", true);
            break;
        case "tcc":
            mostrarSecao("secaoTcc", true);
            mostrarSecao("avaliacaoTcc", true);
            mostrarSecao("avaliacaoEstagio", true);
            break;
    }

    // Exibir apenas a fórmula da situação selecionada (Regular ou DP)
    document.querySelectorAll(".formula-regular").forEach((el) => {
        el.style.display = isRegular ? "block" : "none";
    });
    document.querySelectorAll(".formula-dp").forEach((el) => {
        el.style.display = isRegular ? "none" : "block";
    });
}

function obterCamposVisiveisObrigatorios() {
    const tipoDisciplina = document.getElementById("tipoDisciplina").value;
    const isRegular = document.getElementById("situacaoDisciplina").value === "regular";

    switch (tipoDisciplina) {
        case "teoricaTradicional":
            return isRegular ? ["prova1", "ava"] : ["prova1"];
        case "teoricaTecnologica":
            return isRegular ? ["prova1", "pim1", "ava"] : ["prova1"];
        case "praticaLaboratorio":
            return isRegular ? ["prova1", "relatorio1"] : ["prova1"];
        case "praticaLicenciatura":
            return isRegular ? ["relatorio1", "relatorioFinal", "chat1"] : ["relatorio1", "relatorioFinal"];
        case "tcc":
            return ["tcc1", "banca"];
        default:
            return [];
    }
}

function lerNumero(id) {
    const raw = document.getElementById(id).value.trim();
    if (raw === "") {
        return null;
    }
    const valor = parseFloat(raw.replace(",", "."));
    return Number.isNaN(valor) ? null : valor;
}

function calcular(exibirAvisoVazio = false) {
    const anoIngresso = document.getElementById("anoIngresso").value;
    const situacaoDisciplina = document.getElementById("situacaoDisciplina").value;
    const tipoDisciplina = document.getElementById("tipoDisciplina").value;
    const corte = obterCorte();

    const camposObrigatorios = obterCamposVisiveisObrigatorios();
    const algumPreenchido = camposObrigatorios.some((id) => lerNumero(id) !== null);

    if (!algumPreenchido) {
        if (exibirAvisoVazio) {
            atualizarResultado("Preencha ao menos uma nota para calcular.", "neutro", "—", "—");
        } else {
            atualizarResultado("Aguardando notas", "neutro", "—", "—");
        }
        mostrarSecao("secaoExame", false);
        return;
    }

    const prova1 = lerNumero("prova1") ?? 0;
    const ava = lerNumero("ava") ?? 0;
    const pim1 = lerNumero("pim1") ?? 0;
    const relatorio1 = lerNumero("relatorio1") ?? 0;
    const relatorioFinal = lerNumero("relatorioFinal") ?? 0;
    const chat1 = lerNumero("chat1") ?? 0;
    const tcc1 = lerNumero("tcc1") ?? 0;
    const banca = lerNumero("banca") ?? 0;
    const exameValor = lerNumero("exame");

    // Calcular média da disciplina (MD)
    let md = 0;
    switch (tipoDisciplina) {
        case "teoricaTradicional":
            md = situacaoDisciplina === "dp" ? prova1 : prova1 * 0.9 + ava * 0.1;
            break;
        case "teoricaTecnologica":
            md = situacaoDisciplina === "dp" ? prova1 : prova1 * 0.7 + pim1 * 0.2 + ava * 0.1;
            break;
        case "praticaLicenciatura":
            md =
                situacaoDisciplina === "dp"
                    ? relatorio1 * 0.3 + relatorioFinal * 0.7
                    : relatorio1 * 0.2 + relatorioFinal * 0.7 + Math.min(Math.max(chat1, 0), 1);
            break;
        case "praticaLaboratorio":
            md = situacaoDisciplina === "dp" ? prova1 : prova1 * 0.7 + relatorio1 * 0.3;
            break;
        case "tcc":
            md = tcc1 * 0.7 + banca * 0.3;
            break;
    }

    // Arredondamento da MD
    if (anoIngresso === "2022" && md >= 5.7 && md < 6) {
        md = 6;
    } else if (anoIngresso !== "2022" && md >= 6.7 && md < 7) {
        md = 7;
    }

    // TCC não possui exame
    if (tipoDisciplina === "tcc") {
        mostrarSecao("secaoExame", false);
        const aprovadoTcc = md >= corte;
        atualizarResultado(
            aprovadoTcc ? "Aprovado" : "Reprovado",
            aprovadoTcc ? "aprovado" : "reprovado",
            md.toFixed(2),
            md.toFixed(2)
        );
        return;
    }

    // Aprovado direto pela MD
    if (md >= corte) {
        mostrarSecao("secaoExame", false);
        atualizarResultado("Aprovado", "aprovado", md.toFixed(2), md.toFixed(2));
        return;
    }

    // Precisa de exame: exibe o campo de exame dinamicamente
    mostrarSecao("secaoExame", true);

    if (exameValor === null) {
        const notaMinimaExame = Math.max(0, 10 - md).toFixed(2);
        atualizarResultado(
            `Exame necessário: tire pelo menos ${notaMinimaExame} pontos`,
            "exame",
            md.toFixed(2),
            "Aguardando exame"
        );
        return;
    }

    let mf = md * 0.5 + exameValor * 0.5;
    if (mf >= 4.75 && mf < 5) {
        mf = 5;
    }

    if (mf >= 5) {
        atualizarResultado("Aprovado", "aprovado", md.toFixed(2), mf.toFixed(2));
    } else {
        atualizarResultado("Reprovado", "reprovado", md.toFixed(2), mf.toFixed(2));
    }
}

function atualizarResultado(situacaoTexto, classeStatus, mdTexto, mfTexto) {
    const situacaoEl = document.getElementById("situacaoResultado");
    situacaoEl.textContent = situacaoTexto;
    situacaoEl.className = classeStatus === "neutro" ? "neutro" : `status-badge ${classeStatus}`;
    document.getElementById("md").textContent = mdTexto;
    document.getElementById("mf").textContent = mfTexto;
}

function mostrarSecao(secaoId, mostrar) {
    const secao = document.getElementById(secaoId);
    if (secao) {
        secao.style.display = mostrar ? "block" : "none";
    }
}

function limparAll() {
    const inputs = document.querySelectorAll('input[type="number"]');
    for (const input of inputs) {
        input.value = "";
    }
    const aviso = document.getElementById("avisoValidacao");
    if (aviso) {
        aviso.textContent = "";
        aviso.style.display = "none";
    }
    mostrarSecao("secaoExame", false);
    atualizarResultado("Aguardando notas", "neutro", "—", "—");
}

function ocultarAll() {
    const sections = document.getElementsByTagName("section");
    for (const section of sections) {
        section.style.display = "none";
    }
}

function validarInput(input, limite) {
    const aviso = document.getElementById("avisoValidacao");
    const valor = parseFloat(input.value);

    if (Number.isNaN(valor)) {
        if (aviso) {
            aviso.textContent = "";
            aviso.style.display = "none";
        }
        calcular(false);
        return;
    }

    if (valor < 0) {
        input.value = 0;
        if (aviso) {
            aviso.textContent = "A nota mínima permitida é 0.";
            aviso.style.display = "block";
        }
    } else if (valor > limite) {
        input.value = limite;
        if (aviso) {
            aviso.textContent = `A nota máxima para este campo é ${limite}.`;
            aviso.style.display = "block";
        }
    } else if (aviso) {
        aviso.textContent = "";
        aviso.style.display = "none";
    }

    calcular(false);
}

document.addEventListener("DOMContentLoaded", () => {
    selecaoItens();
});
