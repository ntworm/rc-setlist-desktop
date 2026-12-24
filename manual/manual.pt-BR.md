# RC Setlist: manual do usuário

O RC Setlist é um app que controla o Ableton Live música por música: você vê o setlist, toca, pula entre seções e manda a tela de palco para o celular. Ele roda ao lado do Live, no mesmo computador.

## Instalar {#instalar}

Você precisa do Ableton Live e de Windows ou macOS 13 ou mais novo.

### No Windows {#instalar-windows}

1. Baixe `RC-Setlist-Setup-<versão>.exe` e dê dois cliques.
2. Se aparecer o aviso do SmartScreen, clique em Mais informações e depois em Executar assim mesmo.
3. Aceite o contrato, escolha a pasta e clique em Instalar.
4. Na primeira abertura, o Windows pergunta sobre o firewall. Clique em Permitir. Até essa resposta, a janela do app fica preta.

### No Mac {#instalar-mac}

1. Baixe `RC-Setlist-Mac-arm64.zip` se o Mac for Apple silicon, ou `RC-Setlist-Mac-x64.zip` se for Intel.
2. Descompacte e arraste o RC Setlist.app para Aplicativos.
3. Abra o app uma vez. O macOS bloqueia, porque o app não é notarizado pela Apple.
4. Vá em Ajustes do Sistema > Privacidade e Segurança e clique em Abrir Mesmo Assim. O botão aparece por cerca de uma hora depois da tentativa, e o Mac pede a senha de login.

Se o macOS disser que o app está danificado, abra o Terminal, rode este comando e abra o app de novo:

```
xattr -cr "/Applications/RC Setlist.app"
```

Nós ainda não testamos o app com o Live num Mac, nem abrimos a versão para Intel num Mac.

## Ligar o app ao Live {#ligar-no-live}

O app conversa com o Live por um script chamado RC Bridge, que vem junto. Se a tela de licença aparecer na primeira vez, ative a chave antes: veja [Ativar a licença](#ativar). Depois a configuração abre sozinha. Para voltar a ela, abra **Ajustes**, no ícone da chave inglesa, e toque em **Configurar o Live**.

1. Clique em **Configurar agora**.
2. No passo **Instalar o RC Bridge**, clique em **Instalar** e depois em **Próximo**.
3. Abra o Live, ou reinicie se ele já estava aberto.
4. No Live, vá em Configurações > Link, Tempo & MIDI. Em Control Surface, escolha RCBridge e deixe Input e Output em None.
5. Volte ao app, clique em **Testar a conexão agora** e depois em **Próximo**.
6. Se o computador perguntar, permita o acesso à rede privada, usado pelos celulares. Clique em **Pronto**.

![A configuração do Live, aberta pelo app](img/configurar.png)

O ponto no alto da janela, à direita, fica verde quando o Live responde. Com dois computadores, ele fica laranja se o outro cair. Clique nele para ver o estado do Live e dos outros computadores.

## Marcar as músicas no Live {#marcar}

Você marca as músicas no próprio Live, e o app lê as marcas.

### No Arrangement {#marcar-arrangement}

1. Crie um locator no começo de cada música, com o nome dela.
2. Para marcar uma seção, crie um locator com o nome da música, o sinal `>` e o nome da seção, como `Noite Clara > Refrão`. Dentro da música, `> Refrão` também funciona.
3. No app, abra **Show** e toque no botão de recarregar, à direita de **Contagem**. Se aparecer **Nenhuma música no set**, confira os nomes dos locators no Live e recarregue.

Uma palavra entre colchetes no nome do locator diz ao app o que fazer quando o Live chega naquele ponto:

| No nome do locator | O que acontece |
| --- | --- |
| `[loop]` | Repete a seção até você seguir. |
| `[loop 2x]` | Toca a seção duas vezes no total. |
| `[stop]` | Para o Live ali. |
| `[next]` | Vai para a próxima música do setlist. |
| `[skip]` | Pula para a próxima seção ou música. |
| `[click]` e `[click off]` | Liga e desliga o metrônomo. |
| `[bpm 120]` | Muda o andamento. Para mudar já na hora do pulo, ligue **Definir o tempo do Live ao pular**, em **Ajustes**. |

Você também pode escolher quase tudo isso na ficha da música, sem escrever as tags. Veja [Editar uma música](#editar).

### Na Session View {#marcar-session}

Na aba **Session**, escolha **Session View**. Cada cena com clips vira uma música, com as mesmas regras de nome, e você não precisa de locators. Pular para uma música dispara a cena. O app lembra a escolha de cada Live Set.

A aba lista as cenas, com o número e a duração de cada uma. Com o Live parado, toque numa cena para dizer o que ela é: **Música**, **Seção da música de cima** ou **Deixar de fora**. Isso muda o nome da cena no Live, e **Desfazer**, que aparece por alguns segundos, devolve o nome antigo. Se as cenas levam o nome da música de cima, como `Noite Clara` e `Noite Clara Solo`, toque em **Virar seções** para mudar todas de uma vez.

- `[stop]` para todos os clips quando o clip da cena acaba. `[stop 2b]` para depois de 2 tempos, e `[stop 3s]`, depois de 3 segundos.
- `[next]` dispara a cena da próxima música do setlist quando o clip da cena acaba. `[next 1.5s]` espera um segundo e meio antes.
- `[loop]` não funciona na Session View.

![A aba Session, com as cenas do Live como setlist](img/session.png)

Para voltar aos locators, escolha **Arranjo**.

## Tocar o show {#tocar}

A aba **Show** mostra a música, a seção que toca, a próxima, o andamento, o compasso e o tempo.

1. Toque numa música ou numa seção para pular até ela. Com o Live tocando, o pulo espera a quantização global.
2. Toque em play para começar.
3. Para parar ou mudar de música e de seção pelos botões de baixo, segure o botão por meio segundo. Um toque rápido não faz nada, para evitar acidentes, e o app mostra **Segure para confirmar**.

![A aba Show, com a música que toca e as seções dela](img/show.png)

Acima dos botões de transporte ficam:

- **Guia**, que liga e desliga a faixa guia. Escolha a faixa em **Ajustes**, em **Faixa guia**.
- **Click**, que liga e desliga o metrônomo do Live.
- **Contagem**, que, ligada, conta um compasso antes de tocar quando o Live está parado. Ela começa desligada.
- O botão de recarregar, que lê as marcas do Live de novo.

No alto da janela, o lápis troca entre **Show** e **Edição**. Em **Show**, a lista acompanha a música que toca. O cadeado trava o painel, para ninguém esbarrar.

## Montar os setlists {#setlists}

Um setlist é uma ordem das músicas do Set aberto no Live. Você pode ter vários, um para cada show. Pare o Live antes de criar, escolher, renomear, apagar ou restaurar.

1. Na aba **Setlists**, toque em **Novo setlist** e dê um nome.
2. Abra o menu de três pontos do setlist e escolha **Usar no show**.
3. Abra o setlist e arraste as músicas pela alça para mudar a ordem.

![A aba Setlists](img/setlists.png)

A ordem vale para os botões de próxima e anterior do app. O Live sozinho continua tocando a linha do tempo dele: para ele seguir o setlist, ponha `[next]` num locator no fim de cada música.

O mesmo menu tem **Renomear** e **Apagar**. O setlist em uso não pode ser apagado. Um setlist apagado vai para **Apagados** e volta com **Restaurar**. **Exportar CSV** e **Colorir em arco-íris** valem para o setlist em uso no show.

Para levar os setlists a outro computador:

1. No menu do setlist, escolha **Exportar setlist (pacote)**. O arquivo `.rcsetlist` leva todos os setlists do Set, com cores, notas e letras.
2. Copie o arquivo e o Set do Live para o outro computador, e abra o Set lá.
3. Em **Setlists**, toque em **Importar** e em **Escolher arquivo…**.
4. No setlist importado, escolha **Usar no show**.

## Editar uma música {#editar}

1. Na aba **Show**, toque no lápis para entrar em **Edição**.
2. Dê dois cliques numa música ou numa seção. A ficha dela abre.
3. Mude o que quiser e toque em **Salvar**.
4. No Live, salve o Set: o nome e as tags ficam no locator.

![A ficha de uma música](img/ficha.png)

Na ficha de uma música você muda o nome, a cor, o andamento, o click e as notas, e **Letra** abre a janela de letras. A ficha de uma seção tem o nome, o andamento, o click, o **Loop** e **Pular para**. Nas duas, em **Ao terminar**, **Parar** para o Live quando ele chega neste marcador, e **Pular esta** salta para o próximo.

O nome não pode ter colchetes nem o sinal `>`, porque o app usa esses sinais nas marcas. Na Session View, mude o nome e as tags das cenas no próprio Live: a ficha só guarda a cor e as notas.

## Usar o celular no palco {#celular}

O celular pode operar o show ou só mostrar o que está tocando. Ele se liga ao computador pela rede local, sem internet, e a página abre no navegador.

### Conectar {#celular-como-controle}

1. Conecte o celular na mesma rede do computador.
2. Abra **Rede**, no ícone de Wi-Fi. Em **Celular**, escolha **Controle** ou **Display**.
3. Leia o QR code com a câmera do celular.

**Controle** mostra o setlist e o transporte. **Display** é a tela de palco: mostra a música e a próxima, a seção atual e a próxima, o andamento, o compasso, o click e a letra, com a linha que está cantando marcada. O endereço também está escrito embaixo do QR code. Não publique esse endereço: quem estiver na mesma rede com ele pode controlar o show.

![O celular no controle do show, com o setlist e o transporte](img/celular-controle.png)

![A tela de palco no celular, com a música, a seção e a letra](img/celular-display.png)

### Instalar o certificado {#instalar-o-certificado}

Na primeira vez, o navegador avisa que a página não é segura. Para o aviso sumir, instale o certificado do computador, uma vez em cada aparelho.

1. Em **Rede > Endereço e certificado**, toque em **Instalar no celular**.
2. Leia o QR code do certificado com a câmera.
3. Baixe `RC-Setlist-CA.crt` e instale.

No Android, instale pelas Configurações do aparelho: busque "certificado de CA" e escolha Instalar um certificado > Certificado de CA. Toque em Instalar assim mesmo e escolha o arquivo em Downloads.

No iPhone, permita o download do perfil, abra Ajustes > Perfil Baixado e toque em Instalar. Depois, abra Ajustes > Geral > Sobre > Configurações de Confiança de Certificados e ative RC Setlist local CA.

## Escrever e marcar as letras {#letras}

A letra abre numa janela à parte, para o botão de play continuar à mão. O Live precisa estar conectado. Em **Setlists**, abra o setlist em uso, toque em **Letras** e escolha a música. O botão **Letra**, na ficha da música, leva ao mesmo lugar.

1. Cole a letra, uma linha por verso, e clique em **Pronto**. Se a música já tiver letra, clique antes em **Editar texto**.
2. Marque o tempo da primeira linha e de algumas outras, como explicado abaixo.
3. Clique em **Preencher vazios** para repartir o tempo entre as linhas que faltam.
4. Confira e clique em **Salvar**.

A letra também pode ficar sem tempo nenhum: cole, clique em **Pronto** e em **Salvar**, e no display ela rola junto com a música. No celular, o dedo move a letra e a rolagem segue de onde você deixou. Com tempo em só algumas linhas a letra não salva e fica como **Rascunho** neste computador.

![A janela de letras, com as linhas e os tempos](img/letras.png)

### Marcar as linhas {#marcar-as-linhas}

No modo **Ouvindo**, com a música tocando, aperte **Espaço** no momento em que a linha entra. **Backspace** apaga o tempo da linha de cima e volta para ela, e as setas escolhem a linha. **Tocar do início** recomeça a música. No celular e no tablet, use os botões **Marcar** e **Desfazer**.

No modo **Sem ouvir**, abra uma seção e clique no compasso onde a linha entra. Para um tempo no meio do compasso, digite na caixa ao lado da linha: `17.3` é o terceiro tempo do compasso 17, contado do começo da música.

## Dois computadores no show {#computadores}

O segundo computador pode seguir o primeiro, com o mesmo Set aberto nos dois. O que manda é o **Master**, e o que segue é o **Slave**. Os dois precisam estar na mesma rede, com o servidor ligado em **Rede > Servidor**.

1. No segundo computador, abra **Rede > Computadores** e escolha **Slave** ao lado de **Este computador**.
2. No primeiro, que fica em **Master**, encontre o outro em **Prontos para parear** e clique em **Tornar slave**.
3. Se ele não aparecer, veja no slave o endereço em **Este computador**. No master, digite esse endereço em **Endereço do slave** e clique em **Parear**.

Em **Segue**, no slave, escolha o que ele acompanha: **Tudo**, só o **Transporte**, ou **Independente**, para ele navegar sozinho. Em **Tudo** e **Transporte**, o transporte e os pulos do slave ficam bloqueados.

![A aba Rede, com os computadores do show](img/rede.png)

## Atalhos de MIDI e de teclado {#atalhos}

Em **Ajustes > Atalhos**, **MIDI** e **Teclado** abrem os seis movimentos do show: play, stop, próxima seção, seção anterior, próxima música e música anterior.

1. Abra **Ajustes > Atalhos > Teclado** ou **MIDI**.
2. Aperte **Aprender** na linha do movimento. O botão passa a dizer **Ouvindo…**.
3. Aperte a tecla ou o controle.

Para desistir, clique em **Ouvindo…** de novo. Os atalhos de teclado só funcionam com a janela do app em foco e nenhuma ficha aberta.

Para apagar um atalho, aperte **Limpar** na linha. Em **MIDI**, a linha **Entrada MIDI** escolhe de qual aparelho o app ouve.

## Ativar a licença {#ativar}

O app custa US$ 19,90, em um pagamento só. A mesma chave serve no Windows e no Mac, em um computador. A compra fica na [página do RC Setlist](https://gabworm.gumroad.com/l/rc-setlist), e o [teste grátis](https://gabworm.gumroad.com/l/rc-setlist-trial) dura 10 dias.

### Ativar uma chave paga {#ativar-uma-chave-paga}

1. Pegue a chave no recibo da compra.
2. Abra **Ajustes > Licença**.
3. Cole a chave no campo **Chave de licença**.
4. Clique em **Ativar**.

A ativação fala com o servidor de licença, então precisa de internet. A tela mostra o estado: **Ativada**, **Teste**, **Teste vencido** ou **Não ativada**.

![A ficha de licença, com o estado da chave](img/licenca.png)

### Usar o teste grátis {#usar-o-teste-gratis}

Na ficha de licença, clique em **Testar grátis**. O app abre a página do teste no Gumroad, um produto à parte, com uma chave à parte. Pegue a chave do recibo e ative no mesmo computador.

O teste dura 10 dias a partir da primeira ativação e vale em um computador só. A tela de licença mostra os dias que faltam. Se ele acabar no meio do show, a janela mostra a licença por cima de tudo e os celulares perdem a conexão, então confira a data antes. Seus setlists e letras ficam guardados.

### Trocar de computador {#trocar-de-computador}

Cole a chave paga no computador novo e clique em **Ativar**. A licença passa para ele, e o computador antigo para de funcionar em até 14 dias. Isso pode ser feito uma vez a cada 30 dias. Se precisar antes, escreva para gabwormtrad@gmail.com. A chave de teste não muda de computador.

### Trabalhar sem internet {#trabalhar-sem-internet}

Depois de ativar, você pode tocar sem internet. Quando há internet, o app renova a licença a cada sete dias. Uma falha de rede não tira a licença na hora, mas ela tem validade: se ela vencer, o app trava e os celulares perdem a conexão até ele falar com o servidor. Antes de uma viagem longa sem internet, abra o app conectado uma vez.

## Problemas {#problemas}

### O Live não responde {#live-nao-responde}

1. Em **Ajustes > Live**, clique em **Testar**. A linha mostra **RC Bridge não responde** ou **conectado ao Live**.
2. Para copiar o script, clique em **Instalar** ou **Reinstalar**. O app avisa **RC Bridge instalado. Reinicie o Live.**
3. Abra ou reinicie o Live. Em **Configurações > Link, Tempo & MIDI > Control Surface**, escolha **RCBridge**. Deixe **Input** e **Output** em **None**.

Até o Live responder, a aba **Show** mostra **Sem conexão com o Live**.

### O celular não abre a página {#celular-nao-abre-a-pagina}

1. Confira **Rede > Servidor**: o estado é **Rodando** ou **Parado**. Se estiver parado, clique em **Iniciar**.
2. Conecte o celular na mesma rede do computador e use, em **Rede**, um endereço que o celular consiga acessar.
3. Leia o QR code outra vez.

### O navegador avisa do certificado {#o-navegador-avisa-do-certificado}

Instale o certificado do computador no aparelho. Os passos estão em [Instalar o certificado](#instalar-o-certificado).

### A porta já está em uso {#a-porta-ja-esta-em-uso}

A porta padrão do servidor é `4454` e a do certificado é `4455`. Feche o programa que está usando a porta mostrada na mensagem e abra o RC Setlist de novo.

### A janela do app fica preta {#a-janela-do-app-fica-preta}

O Windows está esperando a sua resposta sobre o firewall. Procure o aviso atrás das outras janelas e clique em Permitir.

### A chave está em uso em outro computador {#a-chave-esta-em-uso-em-outro-computador}

A chave trocou de computador há menos de 30 dias, ou é uma chave de teste, que não troca. Escreva para gabwormtrad@gmail.com e peça a liberação, sem mandar a chave.

### Os setlists somem quando abro outro Set {#o-setlist-fica-vazio-depois-de-abrir-outro-set}

Cada Set do Live tem os seus setlists. Abra o Set desejado, deixe o Live parado e espere o app reconhecer o projeto. Para ver os antigos, abra o Set antigo.

Ao salvar o Set com outro nome, os setlists vão junto se todas as músicas continuarem nele.

No Mac, o app precisa da permissão de Acessibilidade para ler o título da janela do Live: abra Ajustes do Sistema > Privacidade e Segurança > Acessibilidade e permita o RC Setlist. Se o Mac pedir permissão para controlar o System Events, permita também.

## Dúvidas {#duvidas}

### Posso trocar de computador? {#duvida-computador}

Sim, uma vez a cada 30 dias. Cole a chave paga no computador novo e clique em **Ativar**. Veja [Trocar de computador](#trocar-de-computador).

### Como funciona o teste grátis? {#duvida-teste}

São 10 dias desde a primeira ativação, em um computador só. A chave vem da [página do teste](https://gabworm.gumroad.com/l/rc-setlist-trial). Quando o teste acaba, o app mostra **Teste vencido**, a tela de licença cobre a janela e os celulares perdem a conexão. Os seus dados ficam salvos.

### Preciso de internet no palco? {#duvida-internet}

Não, se a licença estiver em dia. O celular e os computadores conversam pela rede local. A internet serve para ativar e renovar a licença, buscar versões novas e enviar relatos.

### E se a rede cair no meio do show? {#duvida-rede}

A tela de palco avisa e tenta voltar sozinha. Se o Live parar de responder, o app mostra **Sem conexão com o Live** e reconecta quando o Live volta. Nada se perde: setlists, letras e opções estão no computador.

### O app mexe no meu set do Live? {#duvida-set}

Quando você edita, sim. O nome, o loop, o click e o andamento que você muda na ficha de uma música são escritos no locator do Live, então salve o Set depois. Setlists, cores, notas e letras ficam nos dados do RC Setlist. Durante o show, o app toca, para, pula, liga o metrônomo e muta ou abre a faixa guia. Com **Definir o tempo do Live ao pular** ligado, cada pulo também muda o andamento do Live.

### Posso usar dois computadores? {#duvida-dois}

Sim. Um é o master e o outro é o slave. Em **Rede > Computadores**, escolha o papel de cada um e o que o slave segue: **Tudo**, **Transporte** ou **Independente**.

### Dois Live Sets podem ter o mesmo nome? {#duvida-nome-do-set}

Dê um nome próprio a cada Live Set. O RC Setlist só distingue os seus Sets pelo nome do arquivo, então dois Sets com o mesmo nome, mesmo em pastas diferentes, dividem os mesmos setlists.

### Como faço backup dos setlists? {#duvida-backup}

O app guarda cópias sozinho. Para voltar a uma, pare o Live, abra **Setlists > Cópias de segurança** e escolha a data. A ordem, as cores, as notas e as letras voltam a ser as daquele dia, e o app guarda antes uma cópia de como está agora.

Para ter uma cópia fora deste computador, abra o menu de um setlist e escolha **Exportar setlist (pacote)**. O arquivo `.rcsetlist` leva todos os setlists do Set, com cores, notas e letras. Guarde-o junto com o Set do Live. Para recuperar, abra o Set e use **Setlists > Importar**.

### Como desfaço uma edição? {#duvida-desfazer}

O app não tem um botão de desfazer para os setlists. Volte a uma cópia em **Setlists > Cópias de segurança**. Um setlist apagado vai para **Apagados** e volta com **Restaurar**. Nas letras, ouvindo a música, **Backspace** apaga o tempo da linha acima da escolhida.

### Qual edição do Live o app usa? {#duvida-edicao}

O app funciona com o Live que tenha a opção Control Surface nas configurações. A extensão RC Setlist para o Live é outro programa, grátis, e precisa do Live 12 Suite Beta.

### O que sai do meu computador? {#duvida-privacidade}

A chave, para ativar e renovar a licença, a consulta de versão nova e os relatos que você enviar. Se você ligar **Enviar falhas automaticamente**, o app manda os erros e as últimas linhas do registro sem perguntar a cada vez. Seus setlists e letras só vão para os celulares e computadores da sua rede.

### Funciona no Mac? {#duvida-mac}

O app tem versões para Apple silicon e para Intel e pede macOS 13 ou mais novo. Nós ainda não testamos com o Live num Mac, então use o teste grátis para conferir no seu. A instalação está em [No Mac](#instalar-mac).

## Atualizar, desinstalar e onde ficam os dados {#atualizar}

### Atualizar o app {#atualizar-o-app}

Quando há uma versão nova, a linha **Versão nova disponível** aparece em **Ajustes > Ajuda e informações**.

1. Clique nela e depois em **Atualizar agora**.
2. Se, no Mac, o app abrir uma pasta com a versão nova, feche o RC Setlist e troque o app na pasta Aplicativos. Nós ainda não testamos a atualização num Mac: se ela não funcionar, baixe o zip novo na sua [biblioteca do Gumroad](https://app.gumroad.com/library) e troque o app.

Setlists, letras, opções e licença continuam.

### Desinstalar o app {#desinstalar-o-app}

No Windows, abra a lista de programas instalados nas Configurações do Windows e desinstale **RC Setlist**. No Mac, arraste o RC Setlist.app da pasta Aplicativos para o Lixo.

Seus setlists, letras e a licença continuam na pasta de dados, para uma nova instalação. Para apagar tudo, apague também essa pasta. O RC Bridge fica na User Library do Live, em Remote Scripts, na pasta `RCBridge`.

### Onde ficam os dados {#onde-ficam-os-dados}

O app guarda tudo numa pasta só:

- No Windows: `%APPDATA%\RC Setlist`.
- No macOS: `~/Library/Application Support/RC Setlist`.

Os setlists exportados ficam na pasta `packages`, dentro dela. O caminho aparece em **Ajustes > Sobre**, em **Pasta de dados**.

## Ajuda {#ajuda}

1. Abra **Ajustes > Ajuda e informações > Relatar um problema**.
2. Descreva o que aconteceu e confira os dados na tela.
3. Clique em **Enviar** para mandar o relatório ao suporte, ou em **Copiar** para colá-lo num e-mail para gabwormtrad@gmail.com.

O relatório não leva a sua chave nem os seus e-mails, mas pode trazer o nome de uma música. Tudo aparece na tela antes de você enviar. Para dúvidas de licença, escreva para o mesmo endereço e não mande a chave.

**Enviar falhas automaticamente**, em **Ajustes > Opções**, só fica ligado se você permitir.
