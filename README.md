# O Cantinho — Sacolas Personalizadas (catálogo + painel)

Catálogo do **O Cantinho | Itens Personalizados** (@ocantinho.personalizados), feito pela **TF Solutions**.

## Loja (`index.html`)
- Modelos de sacola (Branca, Colorida, Premium) em 3 tamanhos, com preços por unidade
- Preço de atacado automático: 10–49 un. preço cheio, 50–99 un. -10%, 100+ un. -18%
- **Enviar minha personalização**: o cliente escolhe modelo, tamanho, cor e alça, envia o logo e vê a simulação da sacola com o valor na hora (pedido mínimo de 10). Pode tirar o fundo branco do logo, ajustar tamanho/altura, colocar texto embaixo e baixar a simulação
- Carrinho em 4 passos (Itens → Entrega → Pagamento → Resumo), CEP com preenchimento automático (ViaCEP), frete estimado por região e desconto no Pix
- Pedido chega pronto no WhatsApp da loja e fica registrado no painel
- Galeria de sacolas já feitas e chamada "Em breve: caixinhas de celular"
- Link direto para abrir o simulador: `#personalizar` ou `#personalizar/colorida`

## Arte do pedido (`arte.html`)
- Ao fechar o carrinho, a simulação e o logo original do cliente ficam guardados e a mensagem do WhatsApp leva o link "Ver a arte"; o painel também tem o botão "Ver arte" em cada pedido
- Na demonstração a arte fica salva só no aparelho onde o pedido foi feito; na versão final vai para o Firebase (imagens reduzidas, 1 gravação por pedido, 1 leitura ao abrir)

## Painel (`admin.html` ou `/painel`)
- **Sacolas e preços:** o dono edita modelos (fotos, descrição, preço por tamanho, mostrar/esconder, duplicar), tamanhos e medidas, pedido mínimo, descontos de atacado, extra do cetim, desconto no Pix, frete grátis, WhatsApp e prazo — tudo fica numa folha só que o site lê
- **Início:** quanto entrou, saiu e sobrou no mês, aviso de estoque baixo e pedidos do site (botão "Recebi o pagamento" lança a entrada sozinho)
- **Entradas e saídas:** lançamentos por mês com categoria
- **Estoque:** botões − e +, ajuste de uma vez e aviso de mínimo
- Instalável no celular (Chrome → "Instalar app")

## Antes de entregar
1. Trocar o `whatsapp` em `dados.js` pelo número do cliente
2. Conferir preços, tamanhos e prazos em `dados.js` (hoje são valores de exemplo)
3. Ajustar o endereço do site nas tags `og:` do `index.html` se o repositório tiver outro nome

## Modo demonstração
Tudo fica salvo no navegador. Senha do painel: `1234`.
Para usar de verdade: Firebase com lista de acesso (`admins`), igual ao Açaí da Bru.

## Imagens
As fotos e o logo foram recortados do print do Instagram (`print-instagram.jpeg`) com `python3 preparar-imagens.py`. Quando o cliente mandar as fotos originais, é só trocar os arquivos em `assets/sacolas/` (mesmos nomes).

A simulação usa uma foto real de sacola branca como base (`python3 preparar-mockup.py` gera `assets/mockup/`): o site pinta a cor escolhida e aplica o logo por cima, mantendo a luz e a sombra da foto. A marca d'água em relevo vem de `assets/marca-dagua.png`.

---
Desenvolvido por **Fabrício Rodrigues Garcia** — [TF Solutions](https://www.tfsolutions.com.br)
