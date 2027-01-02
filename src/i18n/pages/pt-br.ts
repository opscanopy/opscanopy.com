import type { PagesContent } from './en';

const UPDATED = '2026-08-03';
/** Privacy and security pages, revised separately from the terms. */
const UPDATED_PRIVACY = '2027-01-02';

const ptBr: Partial<PagesContent> = {
  ui: {
    updatedLabel: 'Última atualização',
    consent: {
      label: 'Permitir cookies de análise',
      on: 'Os cookies de análise estão ativados. Desmarque a caixa para passar ao modo sem cookies.',
      off: 'Atualmente sem cookies — nenhum cookie de análise é definido sem o seu consentimento.',
    },
    purge: {
      heading: 'Apagar o que as ferramentas guardaram',
      description:
        'Remove deste navegador as entradas guardadas listadas acima (oc-last-v1, oc-snap-v1, oc-handoff-v1). Seu tema, seu idioma, sua escolha sobre análise e seu progresso no Mission 90 são mantidos.',
      button: 'Apagar entradas guardadas',
      empty: 'Nada guardado — nenhuma ferramenta guardou algo neste navegador.',
      done: 'Apagado. Nada está guardado neste navegador agora.',
    },
  },

  privacy: {
    metaTitle: 'Política de Privacidade',
    description:
      'Como o OpsCanopy lida com seus dados: cada ferramenta roda inteiramente no seu navegador. Nada do que você cola é enviado, registrado ou compartilhado.',
    eyebrow: 'Privacidade',
    heading: 'Seus dados nunca saem do seu dispositivo.',
    lead: 'O OpsCanopy foi construído com a privacidade em primeiro lugar. Cada ferramenta roda inteiramente no seu navegador — não há servidor para receber sua entrada, nenhuma conta a criar e nada a enviar. Esta política explica exatamente o que isso significa.',
    updated: UPDATED_PRIVACY,
    sections: [
      {
        heading: 'A versão resumida',
        body: [
          'O texto, os arquivos e a configuração que você cola em qualquer ferramenta do OpsCanopy são processados localmente, dentro da sua própria aba do navegador. Eles nunca são enviados para nós nem para terceiros.',
          'Para que você não precise digitar tudo de novo, a maioria das ferramentas guarda a sua última entrada no seu próprio dispositivo, no armazenamento local do navegador — ela fica na sua máquina, e limpar os dados do site a remove. Ferramentas cuja entrada normalmente é um segredo não guardam nada, e em todas as outras qualquer valor que pareça uma credencial é recusado antes de ser gravado. A lista completa do que é armazenado está abaixo.',
          'Não temos contas de usuário, não exigimos cadastro e não mantemos nenhum banco de dados da sua atividade.',
        ],
      },
      {
        heading: 'O que processamos no seu navegador',
        body: [
          'Cada ferramenta é um pequeno programa que roda como JavaScript do lado do cliente (ou WebAssembly). Quando você cola uma linha de log, uma regra de alerta, uma lista CIDR ou qualquer outra entrada, o processamento acontece na sua máquina. Os resultados que você vê são produzidos localmente e desaparecem da memória quando você sai da página.',
          'Como o trabalho é local, as ferramentas também continuam funcionando offline depois que a página é carregada.',
        ],
      },
      {
        heading: 'O que não coletamos',
        body: [
          'Não coletamos o conteúdo das suas entradas nem das suas saídas. Não usamos cookies de publicidade, rastreadores entre sites ou fingerprinting. Não vendemos, alugamos nem compartilhamos dados pessoais, porque nem sequer os coletamos. Nossa única medição é a análise descrita abaixo: sem cookies por padrão na UE, no Reino Unido e na Suíça, e um único cookie próprio no restante do mundo, a menos que você o desative.',
          'Qualquer preferência que o site memoriza — como o tema claro/escuro ou o idioma — é armazenada no armazenamento local do seu navegador, no seu dispositivo, e nunca é transmitida para nós.',
        ],
      },
      {
        heading: 'O que o site armazena no seu dispositivo',
        body: [
          'Tudo o que o OpsCanopy memoriza fica no armazenamento local do seu navegador, no seu dispositivo, sob um punhado de chaves nomeadas que você pode inspecionar e excluir a qualquer momento. Nada disso é transmitido para nós. Hoje essas chaves são:',
          'theme — sua escolha de tema claro ou escuro.',
          'oc-analytics-consent — sua escolha de permitir cookies de análise, feita no controle desta página.',
          'oc-m90-v1 — seu progresso no Mission 90 Days DevOps: quais dias e missões você marcou como concluídos neste navegador.',
          'oc-m90-backup-meta — quando você fez o último backup desse progresso (e se você dispensou o lembrete de backup), para que o hub do Mission 90 saiba quando vale a pena mostrar um lembrete.',
          'opscanopy:tools:sort — como você ordenou o catálogo de ferramentas pela última vez.',
          'oc-roadmap-… (uma chave por roadmap de aprendizado) — quais tópicos você marcou como concluídos nesse roadmap.',
          'oc-guide-…-pos (uma chave por guia) — sua última posição de leitura nesse guia.',
          'oc-tools-v1 — as ferramentas que você fixou e as últimas que usou, para que as seções "Continue de onde parou" e "Suas ferramentas" possam exibi-las.',
          'oc-cron-tz — o fuso horário que você escolheu no testador de expressões cron.',
          'oc-tests-v1 — seu progresso nos testes práticos: de cada teste, sua melhor pontuação, o número de tentativas e a data da última.',
          'oc-last-v1 — a última entrada que você digitou em uma ferramenta, restaurada automaticamente na próxima vez que você abrir essa mesma ferramenta. Nunca usado nas cinco ferramentas cuja entrada normalmente é um segredo — Decodificador de JWT, Gerador de Hash, Codificador/Decodificador Base64, o Verificador Env Example e o Decodificador de Certificados. Em todas as outras, um valor que pareça uma credencial — um bloco de chave privada, um token de API, um JWT ou uma senha dentro de uma URL — é recusado antes de ser gravado, então um segredo colado num lugar inesperado também não fica guardado. O conversor Docker Run to Compose também não guarda nada quando avisa que um link conteria um segredo e, nesse caso, remove o comando que tinha guardado antes.',
          'oc-snap-v1 — instantâneos que você escolheu explicitamente guardar com o botão "Salvar instantâneo", para voltar a essa entrada exata depois. Disponível em todas as ferramentas, incluindo as cinco acima, já que salvar um é uma ação deliberada sua. A ferramenta Base64 não salva um Secret inteiro do Kubernetes, e o conversor Docker Run to Compose não salva um comando enquanto mostra a nota sobre um segredo.',
          'oc-handoff-v1 — uma transferência única quando você segue um link como "Decodificar como JWT" entre duas ferramentas. Ela vive só nesta aba (sessionStorage, não localStorage) e é apagada assim que a ferramenta de destino a lê — nunca carregada na URL da página, então nunca fica no seu histórico de navegação.',
          'As páginas e os arquivos que você abre também ficam como cópias no cache do seu navegador, para abrir sem conexão. Cada página é guardada com o endereço simples, sem o que você digitou e sem suas palavras de busca.',
          'Limpar os dados do site no seu navegador remove tudo isso. O progresso do Mission 90 pode sobreviver a uma limpeza por meio do arquivo de backup ou do código do hub do Mission 90.',
        ],
      },
      {
        heading: 'Hospedagem e logs de servidor',
        body: [
          'O OpsCanopy é servido como arquivos estáticos a partir de um provedor de hospedagem e de uma rede de distribuição de conteúdo. Como praticamente todos os hosts da web, esses provedores podem manter logs de requisição padrão e de curta duração (por exemplo, um endereço IP e o user-agent do navegador) para entregar as páginas, mitigar abusos e manter o serviço seguro. Esses logs são operacionais e não são usados para criar um perfil seu.',
        ],
      },
      {
        heading: 'Análise de uso (analytics)',
        body: [
          'Usamos o Google Analytics 4 para entender quais ferramentas e guias são realmente úteis: visualizações de página e um punhado de eventos de produto anônimos (por exemplo, “um resultado foi copiado nesta página” ou “um dia do Mission 90 foi marcado como concluído”). Esses eventos carregam apenas o caminho da página — nunca incluem nada do que você digita ou cola em uma ferramenta. Nosso provedor de hospedagem também injeta o Cloudflare Web Analytics na borda, que conta as mesmas visualizações de página sem cookies e sem impressão digital do dispositivo.',
          'Cookies de análise exigem o seu consentimento prévio no Espaço Econômico Europeu, no Reino Unido e na Suíça; se você nos visita de lá, a análise roda por padrão em modo sem cookies (“consentimento negado”): nenhum cookie de análise é definido e nenhum identificador persistente é armazenado no seu dispositivo, a menos que você aceite explicitamente no controle abaixo. No restante do mundo, um cookie de análise próprio (_ga) é definido por padrão para contarmos visitas e vermos quais ferramentas são usadas, e o mesmo controle o desativa. Sua região é deduzida da sua conexão de rede e não é armazenada. Você pode mudar sua escolha a qualquer momento nesta página, e o site funciona exatamente igual nos dois casos.',
        ],
      },
      {
        heading: 'Serviços de terceiros',
        body: [
          'Além dos dois scripts de análise descritos acima, mantemos as dependências externas no mínimo — as fontes são hospedadas por nós mesmos e as páginas não carregam nenhum outro código de terceiros. Não incorporamos redes de publicidade nem pixels de rastreamento social.',
        ],
      },
      {
        heading: 'Alterações nesta política',
        body: [
          'Se esta política mudar, atualizaremos a data exibida no topo desta página. O uso contínuo das ferramentas após uma atualização significa que você aceita a política revisada.',
        ],
      },
      {
        heading: 'Dúvidas',
        body: [
          'Dúvidas sobre privacidade são bem-vindas. Como as issues do GitHub são públicas, escreva para hello@opscanopy.com em vez de abrir uma issue. Relatos de segurança vão para o mesmo endereço — veja a página de Segurança.',
        ],
      },
    ],
  },

  about: {
    metaTitle: 'Sobre o OpsCanopy',
    description:
      'O OpsCanopy é uma copa crescente de ferramentas gratuitas, privadas e baseadas no navegador para engenheiros de plataforma e DevOps — validadores e linters.',
    eyebrow: 'Sobre',
    heading: 'Quem constrói o OpsCanopy e por que tudo roda localmente.',
    lead: 'O OpsCanopy é um conjunto de ferramentas DevOps gratuitas e baseadas no navegador — junto com uma trilha de aprendizado de 90 dias e simulados de certificação — construído por engenheiros que queriam um lugar privado para as tarefas pequenas. Cada ferramenta resolve um problema real e roda 100% do lado do cliente, então o que você cola nunca sai do seu dispositivo.',
    updated: '2026-10-04',
    sections: [
      {
        heading: 'Quem constrói o OpsCanopy',
        body: [
          'O OpsCanopy é construído e mantido por Pushkar Kumar e Asif Khan — engenheiros que se cansaram de colar configurações sensíveis em ferramentas web aleatórias e decidiram construir alternativas rápidas, privadas e do lado do cliente.',
          'Pushkar Kumar — desenvolvedor de software e engenheiro DevOps interessado em DevOps. Ele decidiu criar um recurso gratuito para novos desenvolvedores e engenheiros DevOps que estão aprendendo esse caminho, para que o DevOps possa ser facilmente orientado e aprendido — já que, quando ele começou, não havia um recurso gratuito assim.',
          'O desenvolvimento acontece de forma aberta no GitHub, então você pode auditar exatamente como cada ferramenta se comporta, relatar um bug ou sugerir o próximo utilitário a ser adicionado.',
        ],
      },
      {
        heading: 'Por que ele existe',
        body: [
          'Engenheiros recorrem a ferramentas rápidas dezenas de vezes por dia: validar um arquivo de workflow, decodificar um token, testar uma regex contra linhas de log, calcular uma sub-rede, converter um arquivo de supressão. Ferramentas demais pedem que você cole dados internos sensíveis em um site que silenciosamente os envia para um servidor.',
          'O OpsCanopy adota a abordagem oposta. As ferramentas são rápidas, gratuitas e privadas por construção — nada do que você cola é transmitido, porque não há para onde ir.',
          'Isso inclui os assistentes de IA: uma caixa de chat também é um terceiro, e qualquer coisa que você cola nela fica retida nos servidores de um terceiro. Uma ferramenta que calcula localmente nunca coloca você nessa posição.',
        ],
      },
      {
        heading: 'Princípios',
        body: [
          'Somente local, por construção. Não há servidor que possa receber sua entrada — aqui, a privacidade é arquitetura, e não uma promessa de política.',
          'Determinístico, não plausível. As ferramentas calculam sua saída com parsers reais e aritmética exata, em vez de prever texto com aparência provável.',
          'Grátis para sempre, sem contas. Sem paywall, sem cadastro, sem captura de e-mail — abra uma ferramenta e use.',
          'Código aberto, para você poder auditar. O código completo é público no GitHub, e você pode ler exatamente o que cada ferramenta calcula.',
        ],
      },
      {
        heading: 'Como funciona',
        body: [
          'O site inteiro é estático. Cada ferramenta é um programa autocontido que roda no seu navegador usando JavaScript e, onde ajuda, WebAssembly. Não há backend, nem API, nem sistema de contas. Depois que uma página é carregada, a maioria das ferramentas continua funcionando mesmo sem rede.',
        ],
      },
      {
        heading: 'Como ele é construído e testado',
        body: [
          'Os motores são TypeScript puro. Onde a correção tem uma autoridade a quem responder, os testes estão fixados nela — o comportamento de sub-rede /31 da RFC 3021, os vetores de teste de hash do NIST e um corpus de conformidade versionado para o testador de expressões do GitHub Actions.',
          'Os motores recebem texto e devolvem resultados — sem chamadas de rede, sem nada escondido —, então o comportamento que uma ferramenta afirma ter é reproduzível em um teste.',
        ],
      },
      {
        heading: 'Para quem é',
        body: [
          'É feito para engenheiros de plataforma, SREs, profissionais de DevOps e qualquer pessoa que vive perto da infraestrutura — mas as ferramentas são úteis para qualquer desenvolvedor que queira uma resposta rápida e privada sem instalar nada.',
        ],
      },
    ],
    links: [
      { label: 'OpsCanopy no GitHub', href: 'https://github.com/opscanopy/opscanopy.com', external: true },
      { label: 'Relatar um problema', href: 'https://github.com/opscanopy/opscanopy.com/issues', external: true },
    ],
  },

  security: {
    metaTitle: 'Segurança',
    description:
      'Como o OpsCanopy é construído para que o que você cola fique na sua máquina: sem backend, uma CSP baseada em hashes e um canal para relatar vulnerabilidades.',
    eyebrow: 'Segurança',
    heading: 'O que protege o que você cola.',
    lead: 'Todas as ferramentas aqui rodam no seu próprio navegador. Esta página explica o que isso realmente te dá, o que não dá, e como verificar tudo por conta própria em vez de acreditar na nossa palavra.',
    updated: UPDATED_PRIVACY,
    sections: [
      {
        heading: 'A arquitetura É a garantia',
        body: [
          'O OpsCanopy é um site estático. Não existe servidor que receba a sua entrada, nem banco de dados, nem conta — então “não registramos o que você cola” não é uma política que poderíamos mudar silenciosamente, é algo para o qual não temos mecanismo nenhum.',
          'Isso é imposto no nível da plataforma, não apenas prometido. A Content-Security-Policy define `connect-src` como esta origem mais dois destinos de análise — Google Analytics e Cloudflare Web Analytics — e nada além disso, então a página não tem permissão para enviar dados a nenhum lugar que não tenhamos listado. `frame-ancestors` é `none`, então nenhum outro site pode embutir uma ferramenta e ler o conteúdo. As fontes são hospedadas por nós; não há CDN nenhum para chamar.',
          'Você pode ver isso acontecendo. Abra as ferramentas de desenvolvedor do navegador, vá até a aba de rede, cole algo em qualquer ferramenta e aperte o botão. As únicas requisições de terceiros são o script do Google Analytics e o beacon do Cloudflare Web Analytics injetado pelo nosso provedor de hospedagem — e ambos carregam apenas o caminho da página. Verificamos isso especificamente: um valor de ferramenta escrito no fragmento da URL não chega à análise, porque fragmentos nunca são enviados em uma requisição.',
        ],
      },
      {
        heading: 'Script injetado não roda aqui',
        body: [
          'Cada ferramenta monta seus resultados como HTML e injeta — exatamente o formato que se torna cross-site scripting quando algo dá errado. Duas coisas sustentam isso.',
          'Primeiro, todo valor que chega à página passa por uma única função de escape — nenhuma ferramenta fica de fora. Segundo, o `script-src` da CSP não contém `unsafe-inline`: ele lista um hash SHA-256 para cada script que o build produziu, então um script que o build não produziu simplesmente não executa, mesmo que alguém conseguisse escrevê-lo na página. `object-src` é `none` e `base-uri` está travado nesta origem, o que fecha os dois contornos comuns de uma política de scripts.',
        ],
      },
      {
        heading: 'O que guardamos no seu dispositivo — e o que recusamos',
        body: [
          'Para você não precisar digitar de novo, a maioria das ferramentas guarda a sua última entrada no armazenamento local do navegador. Ela nunca sai da sua máquina, cada chave está documentada pelo nome na página de privacidade, e lá existe um botão que apaga tudo.',
          'Ferramentas cuja entrada normalmente é um segredo — o decodificador de JWT, o gerador de hash, o codificador Base64, o verificador de .env e o decodificador de certificados — não guardam nada. Em todas as outras, um valor que pareça uma credencial (um bloco de chave privada, um token de API, um JWT, uma senha dentro de uma URL) é recusado antes de poder ser gravado, então um segredo colado num lugar inesperado também não fica guardado.',
        ],
      },
      {
        heading: 'Do que isso NÃO te protege',
        body: [
          'Uma extensão de navegador com permissão para ler páginas pode ler o que você cola aqui, exatamente como em qualquer outro site. O mesmo vale para quem tiver acesso à sua máquina desbloqueada, ou para malware nela. Rodar no seu navegador tira a nós da história; não tira todo o resto que já está lá.',
          'Nada aqui atesta as coisas que você cola. Um certificado que esta ferramenta considera válido pode continuar sendo um certificado em que você não deveria confiar, e um workflow que esta ferramenta reporta como limpo pode continuar errado de formas que ela não verifica — muitas páginas de ferramentas listam o que deliberadamente não olham.',
          'E preste mais atenção no hábito do que no site: se colar segredos numa página web virar rotina, o risco está na próxima página onde você fizer isso.',
        ],
      },
      {
        heading: 'Relatar algo',
        body: [
          'Escreva para hello@opscanopy.com. Inclua a página, a entrada e o que você viu. Você recebe resposta em poucos dias, e crédito no changelog quando a correção sair, a menos que prefira não ser citado.',
          'O relato mais valioso é qualquer coisa que tire da página a entrada colada, ou que faça o site executar script que ele não distribuiu. A política completa — escopo, prazos, o que fica fora — está no SECURITY.md do repositório, e de forma legível por máquina em /.well-known/security.txt.',
        ],
      },
      {
        heading: 'Verifique você mesmo',
        body: [
          'O site é licenciado sob MIT e o repositório inteiro é público, incluindo os motores das ferramentas e seus testes. Se alguma afirmação desta página importa para você, o código por trás dela é legível — e os cabeçalhos de segurança são um único arquivo que você pode inspecionar na aba de rede do navegador.',
        ],
      },
    ],
    links: [
      { label: 'Política de Privacidade', href: '/pt-br/privacy/' },
      {
        label: 'SECURITY.md no GitHub',
        href: 'https://github.com/opscanopy/opscanopy.com/blob/main/SECURITY.md',
        external: true,
      },
      { label: 'security.txt', href: '/.well-known/security.txt' },
    ],
  },

  terms: {
    metaTitle: 'Termos e Condições',
    description:
      'Os termos em linguagem simples para usar o OpsCanopy — ferramentas de DevOps gratuitas, fornecidas no estado em que se encontram, sem garantia.',
    eyebrow: 'Termos',
    heading: 'Termos e Condições.',
    lead: 'Estes termos regem o seu uso do OpsCanopy e de suas ferramentas. Eles são escritos em linguagem simples e são intencionalmente curtos. Ao usar o site, você concorda com eles.',
    updated: UPDATED,
    sections: [
      {
        heading: 'Aceitação destes termos',
        body: [
          'Ao acessar ou usar o OpsCanopy, você concorda em ficar vinculado a estes termos. Se você não concordar, por favor não use o site.',
        ],
      },
      {
        heading: 'Uso das ferramentas',
        body: [
          'O OpsCanopy fornece utilitários gratuitos para o seu próprio uso lícito. Você pode usar as ferramentas para trabalho pessoal e comercial. Você concorda em não usar o site de forma indevida — por exemplo, tentando interrompê-lo, sobrecarregá-lo ou usá-lo para infringir a lei.',
          'Como cada ferramenta roda no seu navegador, você é responsável pela entrada que fornece e por revisar a saída antes de confiar nela.',
        ],
      },
      {
        heading: 'Sem garantia',
        body: [
          'As ferramentas são fornecidas “no estado em que se encontram” e “conforme disponíveis”, sem garantias de qualquer tipo, sejam expressas ou implícitas. Não garantimos que as ferramentas serão precisas, livres de erros, ininterruptas ou adequadas a qualquer finalidade específica. Sempre verifique alterações críticas — incluindo saídas de rede, segurança, agendamento e configuração — em relação às suas próprias fontes autoritativas antes de aplicá-las.',
        ],
      },
      {
        heading: 'Limitação de responsabilidade',
        body: [
          'Na máxima extensão permitida por lei, o OpsCanopy e seus contribuidores não são responsáveis por quaisquer danos diretos, indiretos, incidentais ou consequenciais decorrentes do seu uso, ou da incapacidade de usar, o site ou suas ferramentas — incluindo quaisquer decisões tomadas com base na sua saída.',
        ],
      },
      {
        heading: 'Marcas registradas',
        body: [
          'Os nomes de produtos e empresas referenciados pelas ferramentas — incluindo Grafana, Loki, Prometheus, Kubernetes, GitHub Actions e outros — são marcas registradas de seus respectivos proprietários. O OpsCanopy não é afiliado a eles nem endossado por eles. Loki e Grafana são marcas registradas da Raintank, Inc.',
        ],
      },
      {
        heading: 'Alterações nestes termos',
        body: [
          'Podemos atualizar estes termos de tempos em tempos. Quando o fizermos, revisaremos a data no topo desta página. O seu uso contínuo do site após uma alteração significa que você aceita os termos atualizados.',
        ],
      },
      {
        heading: 'Contato',
        body: [
          'Se você tiver dúvidas sobre estes termos, fale conosco pelos canais listados na página de Contato.',
        ],
      },
    ],
    links: [{ label: 'Contato', href: '/pt-br/contact/' }],
  },

  contact: {
    metaTitle: 'Contato',
    description:
      'Entre em contato com o OpsCanopy. Relate um bug, solicite uma ferramenta ou faça uma pergunta pela nossa organização pública no GitHub.',
    eyebrow: 'Contato',
    heading: 'Entre em contato.',
    lead: 'O OpsCanopy é construído e mantido de forma aberta. A maneira mais rápida de relatar um bug, solicitar um recurso ou fazer uma pergunta é pela nossa organização pública no GitHub.',
    sections: [
      {
        heading: 'Bugs e solicitações de recursos',
        body: [
          'Encontrou algo quebrado ou tem uma ideia para uma ferramenta que gostaria que existisse? Abra uma issue no GitHub. Relatos claros e reproduzíveis — o que você colou, o que esperava e o que aconteceu — ajudam a corrigir as coisas rapidamente.',
        ],
      },
      {
        heading: 'Perguntas gerais',
        body: [
          'O GitHub é público, então é o lugar certo apenas para bugs e pedidos de recursos. Para dúvidas sobre privacidade ou segurança, ou qualquer assunto pessoal, escreva para hello@opscanopy.com — relatos de segurança são tratados na página de Segurança. Lemos tudo, mesmo que a resposta demore um pouco.',
        ],
      },
    ],
    links: [
      { label: 'E-mail para hello@opscanopy.com', href: 'mailto:hello@opscanopy.com' },
      {
        label: 'Relatar um problema',
        href: 'https://github.com/opscanopy/opscanopy.com/issues/new',
        external: true,
      },
      { label: 'OpsCanopy no GitHub', href: 'https://github.com/opscanopy', external: true },
      { label: '@opscanopy no X', href: 'https://twitter.com/opscanopy', external: true },
    ],
  },
};

export default ptBr;
