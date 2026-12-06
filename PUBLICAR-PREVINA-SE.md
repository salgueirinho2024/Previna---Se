# Publicar o site da Previna-se

## Vercel

1. Crie um repositório separado para o site institucional e copie os arquivos
   extraídos do ZIP para a raiz, onde ficará `index.html`.
2. Importe esse repositório em um novo projeto da Vercel. Por ser HTML estático,
   escolha **Other** como preset e deixe os comandos de instalação e build sem
   personalizações.
3. Adicione `previna-se.site` em **Domains** nesse novo projeto. Copie os
   registros DNS mostrados pela Vercel para o domínio principal na Hostinger.
   O CNAME **epi** pertence ao outro projeto, o Previna-se EPI.
4. Confira o site e o acesso às três páginas de produto pelo domínio principal.

## Google Search Console

1. Adicione uma propriedade de domínio para `previna-se.site`.
2. Para verificar por DNS, **adicione** na Hostinger o registro TXT entregue
   pelo Google. Ele pode coexistir com outros registros TXT do domínio.
3. Com o domínio público, abra **Sitemaps** e informe
   `https://previna-se.site/sitemap.xml`.
4. Use **Inspeção de URL** para acompanhar a descoberta e a indexação da página
   inicial e das páginas de produto. O sitemap auxilia na descoberta.

Referência oficial: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap?hl=pt-br

## Contato

Em `contact-config.js`, preencha os canais comerciais disponíveis. Use apenas
os dígitos de DDI, DDD e número para o WhatsApp. Informe a URL HTTPS da agenda
para ativar o agendamento. O e-mail cria um botão para abrir o aplicativo
de e-mail com a mensagem preenchida. O envio depende da confirmação da pessoa.

## Páginas do portfólio

- `sistema-de-epi.html`
- `sistema-de-controle-de-extintores.html`
- `sistema-para-consultorias-de-sst.html`

Os endereços canônicos e a imagem de compartilhamento usam `previna-se.site`.
