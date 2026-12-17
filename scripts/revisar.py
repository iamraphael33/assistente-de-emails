"""Revisão local para o operador da pilha Docker Compose."""
import json
import subprocess
import base64

def consultar(sql):
    processo = subprocess.run(
        ["docker", "compose", "exec", "-T", "postgres", "psql", "-XAt",
         "-v", "ON_ERROR_STOP=1", "-U", "triagem", "-d", "triagem"],
        input=sql, text=True, capture_output=True)
    if processo.returncode:
        raise SystemExit(processo.stderr)
    return processo.stdout.strip()

def valor(texto):
    dado = base64.b64encode(texto.encode()).decode()
    return f"convert_from(decode('{dado}','base64'),'UTF8')"

if __name__ == "__main__":
    print(consultar("SELECT row_to_json(i) FROM indicadores_mailflow i;"))
    itens = consultar("""SELECT json_build_object('id',id,'versao',xmin::text,
        'assunto',assunto,'texto',texto,'resultado',resultado)
        FROM fila WHERE estado='revisao'
        ORDER BY (resultado->>'prioridade'='alta') DESC NULLS LAST, recebido LIMIT 20;""")
    if not itens:
        print("Sem mensagens para revisar.")
    for linha in itens.split("\n") if itens else []:
        item = json.loads(linha)
        print(json.dumps(item, ensure_ascii=False, indent=2))
        acao = input("aprovar / editar e concluir (editar) / rejeitar / sair / Enter para pular > ").strip()
        if acao == "sair":
            break
        if acao not in {"aprovar", "editar", "rejeitar"}:
            continue
        texto = input("Resposta final > ") if acao == "editar" else ""
        args = map(valor, [item["id"], acao, texto, item["versao"]])
        print(consultar("SELECT decidir_mailflow(" + ",".join(args) + ");"))
