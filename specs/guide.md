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
      </button> // esse bu
  - </header> 
  - <section>
      // scrowl view
      // um component chamado GroupSofras, para cada pasta de cifras teremos um component desse
  - </section>
      
5. O GroupSofras:
  1. Um component, que ocupara o maximo da tela
  2. Deve ter um borda, mesma cor da Ui tradicional
  3. Dentro deve ter um subcomponent com: title e subscription. 
  4. assim deve ficar:
    subcomponent | <button> 
    // esse button ficará alinhado chame ele de GroupSofrasConfig
  
6. Criação de Cifras:
  <header>
      <input id: search-cifras > // para pesquisa de cifras
      <button> // um button para adição de novas cifras, Conecta o CreateSofrasComponent
  </header>
  <section id: all-cifras> // todas as cifras ja adicionadas ficaram aqui, o input para pequisa de cifras acima, deve ir fazer um search nessas cifras de acordo com as letras em cima irão mudando aqui.
      // scrowlview
      // ler o StorageCifra [CifraDados]
      // para cada cifra em StorageCifra
      // renderizae: <CardSofrasComponent title, tom, uuid ...{todos os metadados da cifra em [CifraDados]}/> // component principal da cifra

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
    * uuid -> criar um uuid para cifra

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
    * 
  * Ao inves de salvar a cifra pela primeira vez no StorageCifra, ele vai Salvar as mundanças.

8. CardSofrasComponent
  - dentro um subcomponent com title (Nome a Cifra), tom: (Tom da Cifra)
  - ao lado do subcomponent um component: button '...'
    - o button ao selecionar deve abrir um dropdown menur com algumas funções:
    - deletar cifra: apagar a essa cifra do CifraStorage
    - editar cifra: Carregar o CreateSofrasComponent no modo edition
  - ao clicar deve abrir o MagicSofrasView
---

9. MagicSofrasView (Um dos components)
  - uma nova tela que deve ocupar a tela 100%
  - <header>h1: title | button: fechar essa tela voltando para a anterior</header>
  - main: conteudo da cifra:

  dados que essa tela deve receber:
  * CifraNameID (Title da Cifra)
  * TomID (Tom da cifras)
  * CifraTextArea (a cifra em si)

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
        "tom_index": 7, // posição do tom, [A-Ab][0, 11]
        "tom_type": "maior" | "menor" // tom maior ou menor?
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
      * uuid -> criar um uuid para cifra
    
---