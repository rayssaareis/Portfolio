<div align="center">

<img src="assets/icons/favicon-48.png" alt="Logo" width="50" /> 

# Portfólio | Rayssa Reis


[![Capa do portfólio de Rayssa Reis](assets/images/websiteScreenshot.png)](https://rayssaareis.github.io/Portfolio/)

**Site:** https://rayssaareis.github.io/Portfolio/

</div>

<br>

Portfólio pessoal de **Rayssa Reis**, desenvolvedora backend em formação com foco em **Java**, **Spring Boot**, **APIs REST** e **PostgreSQL**. Reúne projetos reais, stack organizada por área e canais de contato em uma interface de página única, com identidade visual escura e estética de terminal.

## Sobre o projeto

O site foi construído para apresentar trabalhos de forma direta e verificável: cada projeto descreve o problema que resolve, as tecnologias envolvidas e o que está de fato implementado. A seção de stack organiza 20 tecnologias em quatro grupos (Backend & Desenvolvimento, Banco de Dados & Ferramentas, Linguagens & Sistemas, IA & Segurança), e o contato prioriza e-mail, GitHub, LinkedIn e WhatsApp.

### Seções

- **Início** — apresentação, foco profissional e resumo em código.
- **Sobre** — trajetória, formação e princípios de engenharia, com galeria de registros.
- **Projetos** — destaque para o Clarify AI e cards de projetos complementares.
- **Stack** — tecnologias usadas em projetos e estudos, com logos em máscara CSS.
- **Contato** — e-mail com cópia para a área de transferência e redes profissionais.

## Tecnologias do site

- **HTML5** semântico e acessível.
- **CSS3** puro, com custom properties, Grid, Flexbox, máscaras CSS e animações.
- **JavaScript** vanilla, sem frameworks, dependências ou etapa de build.
- **Canvas 2D** para o efeito de desintegração do retrato (Simplex Noise) e o título da seção Sobre.
- **WebGL2** para o campo de estrelas da seção Contato.

## Destaques técnicos

- **Segurança:** Content Security Policy restritiva, sem scripts, estilos ou handlers inline e sem recursos de terceiros.
- **Acessibilidade:** HTML semântico, skip link, foco visível, navegação por teclado no carrossel e no lightbox, atributos ARIA e suporte a `prefers-reduced-motion`.
- **Performance:** fontes locais em WOFF2 com `preload`, imagens em WebP com `srcset` responsivo e animações pausadas fora da viewport.
- **Privacidade:** sem analytics, cookies, fontes remotas ou requisições externas.

## Estrutura do projeto

```text
Portfolio/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js       # navegação, carrossel, reveal, cópia de e-mail e efeito Simplex
│   ├── galaxy.js     # campo de estrelas em WebGL2 (seção Contato)
│   └── tech-text.js  # título em canvas da seção Sobre
├── assets/
│   ├── fonts/        # Sora e JetBrains Mono (WOFF2 + licenças OFL)
│   ├── icons/        # favicons e ícones
│   ├── images/       # retrato, prints, logos e capa OG
│   └── logos/        # logos das tecnologias em SVG
└── README.md
```

## Como executar localmente

O projeto é estático e não requer instalação de dependências. Sirva a pasta com qualquer servidor HTTP:

```bash
python -m http.server 4173
```

Depois, acesse http://localhost:4173/.

## Publicação

O site é publicado via **GitHub Pages** em https://rayssaareis.github.io/Portfolio/.

## Créditos

- Fontes **Sora** e **JetBrains Mono** sob SIL Open Font License (consulte `assets/fonts/OFL-Sora.txt` e `assets/fonts/OFL-JetBrainsMono.txt`).
- Logos de tecnologias pertencem aos respectivos titulares e são usados apenas para identificá-las.
- Textos, imagens pessoais e identidade visual são de autoria de Rayssa Reis.
