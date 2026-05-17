# Um app de cifras

---
### Fases Visuais:

1. Definir um desginer system, em cores escuras

2. Criar a home screen:
  - Criar um navbar, com 3 intems
  - Home screen será divido, assim:
  - <home>
      <main> // ocupa o maximo tela
      <navbar> controla cada das 3 telas do main, deve ocupar 60pixels
  - </home>
3. A navbar
  - 3 Abas, (Home, Criação de cifras e pequisa, configurações)
  - 
4. A tela home:
  - Na home screen:
  - <header>
      <h1>
        Suas Pastas:
      </h1>
      <button> // Esse button deve ficar alinhado com o h1, flex, com um justify-between
      </button> // conectar ao group sofras create
      <button> // button de downlaod
      </button> abir a DownloadGroupScreen
  - </header> 
  - <section>
      // scrowl view
      // um component chamado GroupSofras, para cada pasta de cifras teremos um component desse
      // cada GroupSofras deve receber o group-uuid, veja [Pasta Storage]
  - </section>

4. DownloadGroupScreen  
  Abir um tela nova 
  input place
  button  
  usar api interna: [DownGroup] 

  - inserir a todas cifras que estão em 'box' para o storage [PastaDados]
    - os dados ja vem na estrutura padrão é so inserir
  - inserir a pasta em no storage [PastaDados]
  - 
  -> da um feedback após a inserção, talvez um toast 
  
5. O GroupSofras:
  - O group sofras recebe uma props a 'group-uuid' que vem repasada internamente
  1. Um component, que ocupara o maximo da tela
  2. Deve ter um borda, mesma cor da Ui tradicional
  3. Dentro deve ter um subcomponent com: title e subscription. 
  4. assim deve ficar:
    subcomponent | <button> 
    // esse button ficará alinhado chame ele de GroupSofrasConfig
    // ao clicar deve abrir um dropdown menu com algun bottoes
      1. Excluir pasta -> excluir a pasta de cifra do storage, use o group-uuid para encontar no storage e excluir
       2. Compartilhar pasta:
          - Carrega grupo + cifras do storage via group-uuid
          - Veja o sistema [CompartilharPasta]
          - Aqui ja temos o 'group-id' da pasta, esse group-id faz referencia no storage [PastaDados]
          - dentro do storage [PastaDados] temos os campos 'cifras' um array coms varios 'uuid' esses uuids fazem referencias as cifras que estão em [CifraDados]
        - 

      obs: dentro das cifras capturadas se algum cifra da [PastaDados] tiver a flag 'imageUri' significa que é uma cifra de imagem e não poderá ser compartilhada, então essa cifra não sera passada no box, conforme abaixo:
      - apos ter todas as cifras, so passa o objeto no campo 'box' conforme descrito em SharePack: [CompartilharPasta]
        
  
  - Ao clicar deve abrir o GroupSofrasView 
  -> repassar o group-uuid para o GroupSofrasView 

5.5 GroupSofrasCreate: 
  - uma nova tela
  - input, titulo da pasta de cifra
  - botão: criar pasta de cifras

  ao clicar no botão ele deve adicionar no storage veja o [Pasta dados]
    * title: (Titulo do Grupo de Cifras)
    * group-uuid: uuid do grupo de cifras
    * cifras: [] por enquanto vazio

5.6 GroupSofrasView
  - deve receber o group-uuid
  - buscar esse group-uuid no storage e receber o uuid de todas as cifras da pasta
  - tendo o uuid de todas as cifras, pesquisar cada cifra no Storage pelo uuid renderizar 
  - renderizar um  <CardSofrasComponent title, tom, modo: pasta groupd-uuid uuid ...{todos os metadados da cifra em [CifraDados]}/>
  - Esse CardSofrasComponent 


  - deve respeitar a ordem das cifras conforme o array cifras[] do grupo no storage
  - Reordenação de cifras:
    - No header, um botão com ícone de lápis (pencil) que ativa o modo reordenação
    - Ao entrar no modo reordenação:
      - O botão lápis é substituído por dois botões: X (cancelar) e checkmark (salvar)
      - Cada CardSofrasComponent ganha dois botões à esquerda: ⬆ e ⬇
      - ⬆ sobe a cifra uma posição; ⬇ desce a cifra uma posição
      - O botão no primeiro item não tem ⬆; o no último não tem ⬇ (desabilitados visualmente)
    - Ao clicar no X: reverte todas as mudanças locais e sai do modo sem persistir
    - Ao clicar no checkmark: persiste a nova ordem no storage (campo cifras[] do grupo) e sai do modo
  - O PlayMode:
    - no Header um Botao de Play
    - Ao clicar abri o MagicPlaySofras

5.7 MagicPlaySofras:
  No header um botão de fechar (close)
  O magic deve renderizar todas as cifras que estão em GroupSofrasView, uma apos a outra
  O que serão renderizados:
    title: titulo da cifra
    content: conteúdo da cifra 
    imageUri: se presente, exibe a imagem da cifra (mesmo cálculo de tamanho original do MagicSofrasView)
  A separação de uma cifra para outra será um uma border-line e um bom padding

6. Criação de Cifras:
  <header>
      <input id: search-cifras > // para pesquisa de cifras
      <button> // um button para adição de novas cifras, Conecta o CreateSofrasComponent
  </header>
  <section id: all-cifras> // todas as cifras ja adicionadas ficaram aqui, o input para pequisa de cifras acima, deve ir fazer um search nessas cifras de acordo com as letras em cima irão mudando aqui.
      // scrowlview
      // ler o StorageCifra [CifraDados]
      // para cada cifra em StorageCifra
      // renderizar: <CardSofrasComponent title, modo:natural tom, uuid ...{todos os metadados da cifra em [CifraDados]}/> // component principal da cifra

  // para a pequisa de cifras: 
  - por padrão o input (search-cifras) vem vazio, por está vazio todas as cifras do CifraStorage estarão visieveis
  - a cada palavras que for sendo digitado no input o sistema ira mostrando as cifras de acordo com o texto
  </section>

7. O CreateSofrasComponent: // principal component da criação de uma cifra
  - Uma tela principal por cima de toda a estrutura:
  - Nome da tela: Criar Cifra ao Lado um Icone de Add (ImportOutherSiteCifra)
  - Dentro, o primeiro component:
  - um input com label acima, o placeholder é titulo da cifra/musica [CifraNameID]
  - um input com label acima: o placeholder é tom da musica [TomID]
  - abaixo um text-area: Onde serão escritas as cifras (TextArea -> CifraTextArea [ID])
  - abaixo um button: Dois button (Adicionar cifra, cancelar)
  
  - Image Picker (ícone de imagem ao lado do título):
    - Abre a galeria com expo-image-picker, usando `legacy: true` para evitar crash no Android PhotoPicker
    - Requer permissão de acesso à mídia
    - A imagem é exibida em preview abaixo do textarea, com botão X para remover
    - O preview calcula tamanho original via `Image.getSize()` e ajusta à largura da tela mantendo proporção
    - Ao salvar, a imagem é copiada para `FileSystem.documentDirectory + "images/{cifraId}.jpg"` e o caminho é salvo em `imageUri`
    - Modo edição carrega a imagem existente e permite trocar/remover

  - ImportOutherSiteCifra:
    - Uma nova tela
    - um text: importar do cifra club
    - um input (Placeholder: URL do Cifra Club)
    - Um Button (Esse button devolvera a cifra a tela O CreateSofrasComponent no component CifraTextArea ), // para essa função d de importar cifra extrerna, usaremos um api rest externa. 
    - função service: CaptureExternalCifra
    - O button deve colocar um load spinner, o que é o tempo da requisão da api
    - ver em [Api-Content] todos os campos ada api
    - além de devolver a cifra na tela, a api também deve o nome da cifra para CifraNameID, e o tom para [TomID]
    - para a cifra, usar o campo: cotent_html, a cifra com formatações
    

  . A criação da cifra: 
  - dados: 
    * CifraNameID (Title da Cifra)
    * TomID (Tom da cifras)
    * CifraTextArea (a cifra em si)
    * TypeTom -> [MecanimosDeTom]
    * TomIndex
    * uuid -> criar um uuid para cifra

    se o ImportOutherSiteCifra for usado esses dois campos serão usados na criação da cifra:
      * isImported = true | false
      * urlImported: string // url do cifra club

  Esses são são os dados das cifra
  Salvar as cifras no StorageCifra veja: [CifraDados]

  ### O modo edition desse component:
  * quando esse component for carregado no modo edition, ele devera ser carregado usando os metadados da cifra:
  * ImportOutherSiteCifra, esse button não deve ser carregado quando estiver em modo edition
  * O usuario aqui vai fazer as moddificações que ele quiser nos dados:
  * dados mutaveis: 
    * CifraNameID (Title da Cifra)
    * TomID (Tom da cifras)
    * CifraTextArea (a cifra em si)
    
  * Ao inves de salvar a cifra pela primeira vez no StorageCifra, ele vai Salvar as mundanças.

8. CardSofrasComponent
  - dentro um subcomponent com title (Nome a Cifra), tom: (Tom da Cifra)
  - ao lado do subcomponent um component: button '...'

  * Modo 'natural':
    - o button do subcomponent ao selecionar deve abrir um dropdown menur com algumas funções:
    - deletar cifra: apagar a essa cifra do CifraStorage
    - editar cifra: Carregar o CreateSofrasComponent no modo edition
    - adicionar cifra a pasta: 
      - carega uma tela listando todas a pasta de cifra do storage de [PastaDados]
      - deve um checkbox, a cada checkbox marcado salva essa cifra no campo: cifra de [PastaDados]
      - se essa cifra ja estiver nessa pasta, esse checkbox ja deverá esta marcado


  * Modo 'Pasta'
    - no modo pasta esse component deve receber o "group-uuid"
     o button do subcomponent ao selecionar deve abrir um dropdown menur com algumas funções:
    - remove cifra da pasta: 
      encontra pasta no storage pelo "group-uuid"
      e remover dessa pasta o uuid do CardSofrasComponent Atual

  - Se a cifra tiver `imageUri`, exibe uma thumbnail de 40×40 à esquerda do título
  - A thumbnail usa `<Image source={{ uri: imageUri }}>` diretamente (caminho local do FileSystem)

  Esse card deve ter dois modos, o modo 'natural' e "pasta"
  - ao clicar deve abrir o MagicSofrasView
  
---

9. MagicSofrasView (Um dos components)
  - uma nova tela que deve ocupar a tela 100%
  - <header>
      h1: title | button: fechar essa tela voltando para a anterior
      subcomponent:
      - dois botões e uma label
      <button>: -
      <label>: #TomID
      <button>: +

  usar os algoritmos de ChordTransposeAlgorithm
  Quando o usario mudar os tons, dele deve editar o storage:
  campos a serem mudados no stoarge: [CifraDados]
    * TomID -> O novo tom da cifra
    * CifraTextArea (o content da cifra com os novos tom)
    * TomIndex -> o novo tom index 
  a cada clique nos btns (-, +) ele vai fazer sua função.
  use o uuid para fazer a mundança no storage

  </header>
  - <main>
    - conteudo da cifra
    - zoom, com o efeio pinça ele da scroll zoom, alem de permitir puxar para um lado e outro

  - Se a cifra tiver `imageUri`, exibe a imagem acima do conteúdo:
    - Usa `Image.getSize()` para obter as dimensões originais
    - Exibe no tamanho original, limitado à largura da tela (com padding), mantendo proporção
    - A imagem tem `borderRadius` e fundo `surfaceLight` enquanto carrega

  - Sistema de Zoom (pinch gesture + botões +/-):
    - Pinça com dois dedos para zoom in/out (via `Gesture.Pinch()` do gesture-handler)
    - Dois botões com ícone de texto (tamanhos diferentes) e label percentual
    - zoomIn: scale *= 1.25 (máx 3.0)
    - zoomOut: scale /= 1.25 (mín 0.5)
    - O zoom NÃO usa `transform: scale` — em vez disso, escala a `fontSize` do texto e as dimensões da imagem
    - `scaledFontSize = Math.round(fonts.size.md * scale)` — aplicado dinamicamente ao `<Text>` ou `<HtmlCifra>`
    - `HtmlCifra` aceita prop `fontSize?: number` que define o `fontSize` e `lineHeight` do texto base
    - Dimensões da imagem: `width * scale, height * scale` com base no tamanho original (`Image.getSize`)
    - O padding fixo fica no `scrollContent` (FORA do zoom), mantendo espaçamento consistente
    - ScrollViews (vertical + horizontal) funcionam corretamente porque o layout reflete o tamanho real do conteúdo

  dados que essa tela deve receber:
  * CifraNameID (Title da Cifra)
  * TomID (Tom da cifras)
  * CifraTextArea (a cifra em si)
  * TomIndex // tom principal
  * uuid
  * imageUri?: string // caminho da imagem local

---
### InfaBasica:'
1. Adicionar uma function, em pasta services [Api-Content]
  - CaptureExternalCifra:
  - usar api rest, via axios
  - link: https://sofras-api-next.vercel.app/api/v2/cifra?url=
  - method: get
  - param: url? = [link da cifra]
  - provavelmente isso será uma promisse
  - retorno da api um json:
    - {
        "artist": string
        "song":  string // nome da cifra
        "tom": [A-Ab] // A, A#, B, C...Ab 
        "content": cifra completa sem formatações.
        "content_html": cifra completa, mas as formatações em html, acordes como <b><b>
      };
}

2. Storage
  Teremos dois storages: [CifraDados]
   1. CifraStorage:
    Campos:
      * CifraNameID (Title da Cifra)
      * TomID (Tom da cifras)
      * CifraTextArea (a cifra em si)
      * TomIndex (Classificação do Tom em Index)
      * TomType: "maior" | "menor"
      * uuid -> criar um uuid para cifra
      * isImported = true | false
      * urlImported: string // url do cifra club
      * imageUri?: string // caminho local para imagem da cifra, ver [SistemaDeImagens]
  
  2. GroupCifraStorage: [PastaDados]
    Campos:
      * title: (Titulo do Grupo de Cifras)
      * group-uuid: uuid do grupo de cifras
      * cifras: [] referênciar cada 'uuid' do campo de cifra storages


  ### Imagens no compartilhamento:
  - Cifras com `imageUri` são **excluídas** do payload `box` e também do array `cifras` (IDs)
  - `shareGroup.ts` filtra: `idsComImagem` (excluídas) vs `idsSemImagem` (enviadas)
  - Retorna `hasImages: boolean` e `excludedCount: number` para o frontend
  - `GroupSofras.tsx` exibe Alert: "1 cifra com imagem foi excluída do compartilhamento." (ou plural)
  - O compartilhamento prossegue normalmente com as cifras restantes

3. SharePack: [CompartilharPasta]
  O Sitema de Share
  Usaremos Uma Api Externa Chamada 
  - link: https://sofras-api-next.vercel.app/api/save-group
  - method: POST
  body {
    "groupUuid": "c1040326-a5ae-4e36-8186-ad263f24d263",
    "title": "Nome do Grupo",
    "cifras": ["f1b46506-14e4-412e-b873-4089f51e2e15"],
    "box": [
      {
        "id": "f1b46506-14e4-412e-b873-4089f51e2e15",
        "title": "Gloria",
        "tom": "A",
        "content": "<b>A</b>      <b>C#m7</b>    <b>D</b>    <b>A</b> <b>E/G#</b>\nGloria in excelsis Deoooo",
        "contentHtml": "<b>A</b>      <b>Dbm7</b>    <b>D</b>    <b>A</b> <b>E/Ab</b>\nGloria in excelsis Deoooo\n",
        "tomIndex": 0,
        "tomType": "maior"
      }
    ]
  }

  reposta:
  {
  "groupCreated": true,
  "sharedID": "5b6a5659-39f2-46c0-97f5-5f6e4e54c996",
  "sharedLink": "/api/shared/5b6a5659-39f2-46c0-97f5-5f6e4e54c996"
  }

  # Veja api.md para mais informações

4. DownGroup: [DownGroup]
  ```
  GET /api/shared/5b6a5659-39f2-46c0-97f5-5f6e4e54c996
  ```
  
  ### Resposta (200)
  
  ```json
  {
    "groupUuid": "c1040326-a5ae-4e36-8186-ad263f24d263",
    "title": "Nome do Grupo",
    "cifras": ["f1b46506-14e4-412e-b873-4089f51e2e15"],
    "box": [
      {
        "id": "f1b46506-14e4-412e-b873-4089f51e2e15",
        "title": "Gloria",
        "tom": "A",
        "content": "...",
        "contentHtml": "...",
        "tomIndex": 0,
        "tomType": "maior"
      }
    ],
    "sharedID": "5b6a5659-39f2-46c0-97f5-5f6e4e54c996",
    "createdAt": "2026-05-17T16:20:42.284Z",
    "updatedAt": "2026-05-17T16:20:42.284Z"
  }
```

5. Sistema de Imagens: [SistemaDeImagens]
  As imagens no app são ARQUIVOS LOCais, armazenadas em `FileSystem.documentDirectory + "images/"`.
  Elas NÃO são incluídas no compartilhamento/download — servem apenas como complemento visual local.

  ### Fluxo de Salvamento:
  1. Usuário seleciona imagem da galeria via `ImagePicker.launchImageLibraryAsync({ legacy: true })`
  2. No `handleSave` de `CreateTab`, chama `saveImage(cifraId, sourceUri)` em `cifraStorage.ts`
  3. `saveImage` copia o arquivo da URI da galeria para `images/{cifraId}.jpg`
  4. O caminho resultante (ex: `file:///data/.../images/abc-123.jpg`) é salvo no campo `CifraData.imageUri`
  5. O JSON `cifras.json` guarda apenas essa string de caminho, não o binário

  ### Exibição:
  - **CardSofrasComponent:** `<Image>` de 40×40 como thumbnail, posicionada à esquerda do título
  - **MagicSofrasView / MagicPlaySofras:** Usa `Image.getSize()` para obter dimensões originais. Exibe a imagem com largura máxima = tela (menos padding), altura proporcional. Aplica `borderRadius.md` e fundo `surfaceLight` enquanto carrega.
  - **CreateSofrasComponent:** Preview no formulário com botão X sobreposto para remover

  ### Limpeza automática:
  - `removeCifra(id)` chama `deleteImage(id)` → deleta `images/{id}.jpg`
  - `updateCifra(cifra)` compara `old.imageUri` com o novo; se mudou, deleta a imagem antiga
  - `deleteImage` verifica se o arquivo existe antes de tentar deletar (evita erros)

  ### Compartilhamento:
  - Cifras com `imageUri` são **excluídas** do payload (`box` + `cifras` IDs)
  - `shareGroup.ts` separa `idsComImagem` (excluídas) e `idsSemImagem` (enviadas)
  - Retorna `hasImages` + `excludedCount` para o frontend
  - `GroupSofras.tsx` exibe Alert com a quantidade exata de cifras excluídas

  ### Download:
  - A API de download (`GET /api/shared/{id}`) não possui campo de imagem
  - Cifras baixadas vêm SEM `imageUri` — não há suporte a download de imagens

6. TomTranspose: [MecanimosDeTom]
   Preferência de notação: sustenidos (#) são preservados. As únicas exceções são D# → Eb e A# → Bb (convertidas para bemóis).

   1. Array cromático: `["A", "A#", "B", "C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#"]`
      - Notas com sustenido: A#, C#, D#(vira Eb), F#, G#
      - NOTE_ALIASES converte flats de entrada para o equivalente: Bb→A#, Db→C#, Eb←(D#), Gb→F#, Ab→G#

   2. ClassificadorDeTom // TypeTom
     - Veja se a segunda/teceira letra do tom é um 'm'
     - caso seja é menor. 'Am' -> menor, 'Dm' -> menor, A#m  -> menor, D# -> maior
   
   3. IndexClassification // TomIndex
     A - G# (Sendo 0, 11) // os index [A, A#, B, C, C#, D, Eb, E, F, F#, G, G#]
     Também deve funcionar para tons menores. Entrada em bemol é normalizada via NOTE_ALIASES.
   
   4. ChordTransposeAlgorithm // Transposição
      - transposeTom(tom, semitons): desloca o tom base no array cromático [+-semitons % 12], preservando menor/maior
      - transposeChord(acorde, semitons): extrai a raiz do acorde (ex: "C#" de "C#m7"), translada no array cromático, mantém o modificador ("m7")
      - transposeContent(texto, semitons): para texto plano, divide em linhas > tokens, testa cada token contra o padrão /^[A-G][#b]?(m|dim|aug|°|+|[2-9]|1[13]|sus[24]?|add[249]?|maj[79]?|6|9|11|13)?(\/[A-G][#b]?)?$/ se casa → transpoe o token
      - transposeContentHtml(html, semitons): para HTML, substitui <b>acorde</b> > transpõe o acorde dentro da tag
---