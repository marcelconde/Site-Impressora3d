# Decisões

Duradouras, com o motivo. As datas são dos commits ou do pedido de Marcel.

1. **Service worker sem cache (2026-05-25).** Os produtos precisam aparecer atualizados na hora.
2. **Orçamento como registro imutável, com aceite por e-mail (2026-09-06).** Versões, hashes e código de confirmação dão integridade ao aceite. Não é assinatura digital certificada.
3. **Frete só por PAC e SEDEX.** Filtrado na API e no navegador.
4. **Acompanhamento sem cadastro (2026-09-06).** O cliente recebe um link privado por e-mail e não cria senha.
5. **Exclusão de orçamento é lógica (2026-09-07).** Os dados ficam para auditoria; a visão `active_quotes` os esconde.
6. **Notas no repositório (2026-12-31).** Pedido de Marcel: toda sessão, em qualquer computador, consulta e atualiza as notas. `AGENTS.md` é a fonte única para várias IAs, e as notas ficam em `docs/memory/`, não em `.claude/`, para servir a todas elas.
7. **Testes de navegador com `channel: 'chrome'` (2026-12-31).** O caminho fixo do macOS impedia rodar no Windows e na nuvem.
8. **Publicação sem nova confirmação (2026-12-31).** Marcel autorizou publicar as mudanças que ele pedir quando todos os testes passarem; se algo sair errado, ele avisa para corrigir. As condições estão em `AGENTS.md`, seção Publicação.
