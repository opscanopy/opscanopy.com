---
title: "YAML: mapping values are not allowed in this context"
description: "Mapping values are not allowed in this context: YAML encontró dos puntos donde no los esperaba. Las causas, cómo hallar la línea y cómo arreglar cada una."
pubDate: 2027-01-01
tags: ["yaml", "debugging", "devops"]
lang: es
translationOf: "yaml-mapping-values-are-not-allowed"
relatedTool:
  name: "JSON ↔ YAML Converter"
  href: "/json-yaml-converter"
---

![Un archivo YAML corto con la línea a: b: c. Los segundos dos puntos están rodeados con un círculo y una flecha los señala](/blog/yaml-mapping-values-are-not-allowed-hero.svg)
<!-- keywords: primary: mapping values are not allowed in this context (10 suggestions) | secondaries: mapping values are not allowed here, found character that cannot start any token, did not find expected key | source: Google autocomplete and Stack Overflow question 56612042 (2027-01-01) -->
<!-- insight: the column points at the colon, not at the mistake: PyYAML, Docker Compose and our converter name the same line and column, kubectl names only the line, leaves it out on line 1 and counts from the start of the document in a file with --- | samples run: 2027-01-02 -->

Añades una etiqueta a un manifiesto, ejecutas `kubectl apply` y no se aplica nada:

```text
error: error parsing deployment.yaml: error converting YAML to JSON: yaml: line 5: mapping values are not allowed in this context
```

En español: los valores de un mapping no están permitidos en este contexto. La línea 5 dice `labels:`. La palabra está bien escrita y los dos puntos son correctos. El parser se refiere a otra cosa: en ese punto del archivo no se permitían dos puntos.

> **TL;DR**
>
> - YAML encontró dos puntos seguidos de un espacio, o del final de la línea, en un lugar donde no puede empezar ninguna clave nueva.
> - Lo causan tres errores: dos puntos dentro de un valor sin comillas, una línea con demasiada sangría, y dos puntos o un espacio que faltan en la línea de arriba.
> - Ve a la línea y la columna indicadas. Si esa línea parece correcta, lee la **de arriba**.
> - Pon el valor entre comillas o alinea la clave con sus vecinas.

## ¿Qué significa "mapping values are not allowed in this context"?

Un mapping es la palabra de YAML para una lista de pares `clave: valor`. El valor es lo que sigue a los dos puntos y un espacio. Así que el mensaje se lee: "He encontrado `: ` aquí, pero no estoy en un lugar donde pueda haber una clave".

Casi siempre, el parser todavía está leyendo el valor anterior. YAML tiene una regla estricta para los valores sin comillas: [nunca deben contener dos puntos seguidos de un espacio](https://yaml.org/spec/1.2.2/#733-plain-style). Cuando uno los contiene, el parser no puede distinguir tu texto de una clave nueva, y se detiene.

Cada programa imprime el mismo fallo con otras palabras:

| Programa | Qué imprime |
|---|---|
| kubectl 1.36.1 | `yaml: line 2: mapping values are not allowed in this context` |
| Docker Compose 5.3.1 | `go-yaml load error in scanner at L2.C20: mapping values are not allowed in this context` |
| PyYAML 6.0.3, `yaml.safe_load` | `mapping values are not allowed here` … `line 2, column 20` |
| PyYAML con su biblioteca en C | `mapping values are not allowed in this context` … `line 2, column 20` |

La frase viene de la biblioteca en C [LibYAML](https://github.com/yaml/libyaml/blob/master/src/scanner.c) y de su [pariente en Go](https://github.com/yaml/go-yaml/blob/main/internal/libyaml/scanner.go). El escáner propio de PyYAML dice ["here"](https://github.com/yaml/pyyaml/blob/main/lib/yaml/scanner.py) en lugar de "in this context". La causa es la misma.

## ¿Cómo encuentras la línea?

La línea y la columna señalan los dos puntos que no se pudieron aceptar. Ahí es donde el parser se rindió, que no siempre es donde cometiste el error. Comprueba en este orden:

1. **La línea indicada.** ¿Su valor contiene un segundo `: `? Es la causa 1.
2. **Su sangría.** ¿Está más adentro que la línea de arriba, aunque esa línea ya tiene un valor? Es la causa 2.
3. **La línea de arriba.** ¿Le faltan los dos puntos, o el espacio que va detrás? Es la causa 3.

kubectl exige más atención. No da ninguna columna, y tampoco da la línea si el fallo está en la línea 1. En un archivo con varios documentos, cuenta desde el principio del documento y no desde el principio del archivo. Pusimos el fallo en la línea 6 de un archivo cuyo segundo documento empieza después de la línea 2, y kubectl dijo `line 4`.

Si tu herramienta solo nombra una línea, pega el archivo en el [convertidor JSON ↔ YAML](/es/json-yaml-converter/). Muestra la línea y la columna, y se ejecuta en tu navegador, así que el archivo no se sube a ningún sitio.

## Causa 1: ¿hay dos puntos dentro del valor?

Es la que te encuentras en nombres de pasos, mensajes de log y comandos de shell:

```yaml
name: api
description: Deploy: prod   # BAD
```

Todo lo que sigue a `description: ` es un único valor sin comillas, y contiene `: `. El convertidor lo comunica así:

```text
A plain value cannot contain ": " — at line 2, column 20. Wrap the value in quotes, e.g. msg: "hello: world".
```

Dice que un valor sin comillas no puede contener `: ` y que lo pongas entre comillas. Debajo de esa línea nombra también la frase de esta página, para que puedas relacionar las dos. Pon el valor entre comillas:

```yaml
name: api
description: "Deploy: prod"   # FIXED
```

En un comando cuesta más verlo, porque ya lleva comillas. No sirven, porque empiezan en medio del valor:

```yaml
steps:
  - run: echo "Status: ok"   # BAD
```

Usa un bloque con `|`. Dentro de él, los dos puntos y las comillas son texto normal:

```yaml
steps:
  - run: |   # FIXED
      echo "Status: ok"
```

Dos puntos al **final** de un valor son el mismo fallo: `title: Note:` falla en la columna 12. La documentación de Ansible pone [`windows_drive: c:`](https://docs.ansible.com/projects/ansible/latest/reference_appendices/YAMLSyntax.html#gotchas) como ejemplo.

Dos puntos *sin* un espacio detrás no dan problemas, así que no tienes que poner todo entre comillas. Las reglas de YAML [los permiten a propósito](https://yaml.org/spec/1.2.2/#742-flow-mappings), para direcciones web y horas:

```yaml
url: http://example.com:8080/x
image: nginx:1.27
path: C:\data
```

> **Cuidado:** las horas sin comillas se cargan, pero no en todas partes como texto. PyYAML lee `at: 12:30` como el número 750. Nuestro convertidor conserva el texto `12:30`. Pon las horas entre comillas.

## Causa 2: ¿la línea tiene demasiada sangría?

Este es el manifiesto del principio:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
    labels:   # BAD
      app: api
```

`name` ya tiene su valor, `api`. Una línea más profunda después de él no puede ser hija de `name`, así que el parser la lee como más texto del mismo valor: `api labels`. Entonces se topa con los dos puntos. Nuestro convertidor lo llama `Bad indentation of a mapping entry — at line 5, column 11.`, es decir, sangría incorrecta en una entrada de un mapping.

Alinea la clave con sus vecinas:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  labels:   # FIXED
    app: api
```

Los archivos de Compose se rompen igual cuando `ports:` se desplaza demasiado hacia dentro:

```yaml
services:
  web:
    image: nginx
      ports:   # BAD
        - "80:80"
```

Mueve `ports:` y su lista dos espacios a la izquierda, para que empiece debajo de `image:`.

Los textos largos tienen el mismo problema. Si una descripción ocupa dos líneas y la segunda contiene `: `, usa `>-`. Une las líneas en un solo valor:

```yaml
description: >-   # FIXED
  first line
  second: line
```

## Causa 3: ¿el error está en la línea de arriba?

Aquí la línea indicada es correcta, y por eso esta causa es la que más se tarda en encontrar.

Faltan los dos puntos:

```yaml
spec
  replicas: 2   # BAD: reported here, but the colon is missing after spec
```

Falta el espacio después de los dos puntos:

```yaml
server:
  host:localhost
  port: 8080   # BAD: reported here, but the space is missing after host:
```

Sin el espacio, `host:localhost` no es una clave y un valor. Es un único texto, tal como describen las reglas de YAML para [`a:1`](https://yaml.org/spec/1.2.2/#742-flow-mappings). El parser espera que ese texto continúe, y no nota el problema hasta los siguientes dos puntos. Corrige la línea de arriba y el error desaparece:

```yaml
server:
  host: localhost   # FIXED
  port: 8080
```

## ¿Y si el mensaje es un poco distinto?

Estos mensajes vienen de errores parecidos:

| Mensaje | Línea típica | Solución |
|---|---|---|
| `found character that cannot start any token` (un carácter que no puede empezar ningún elemento) | Un tabulador al principio de una línea | Usa espacios. YAML [prohíbe los tabuladores en la sangría](https://yaml.org/spec/1.2.2/#61-indentation-spaces) |
| El mismo mensaje | `user: @alice`, o un valor que empieza por un acento grave | Ponlo entre comillas. Los dos caracteres están [reservados](https://yaml.org/spec/1.2.2/#53-indicator-characters) |
| `did not find expected key` (falta la clave esperada) | `cmd: "echo" hi` | Pon entre comillas el valor entero: `cmd: '"echo" hi'` |
| `invalid map key` (kubectl), `found unhashable key` (PyYAML): una clave no válida | `image: {{ .Values.image }}` | Ver más abajo |

En algunos de estos casos, kubectl nombra la línea anterior a la real. Con una clave que tenía la misma sangría que los elementos de la lista de encima, PyYAML señaló la línea 3 y kubectl dijo `line 2`.

## ¿Por qué falla una plantilla de Helm?

Un archivo de la carpeta `templates/` de un chart todavía no es YAML. `{` inicia un mapping en YAML, así que `{{ .Values.image }}` se lee como un mapping dentro de otro mapping. Nuestro convertidor lo dice directamente:

```text
{{ .Values.image }} is a template placeholder, not YAML — at line 1, column 8. Render the template first (for a Helm chart: helm template), or put the whole value in single quotes to keep the placeholder as text.
```

En otras palabras: es un marcador de plantilla, no YAML; renderiza primero la plantilla o pon el valor entero entre comillas simples para conservarlo como texto. Ejecuta primero [`helm template`](https://helm.sh/docs/helm/helm_template/) y comprueba su salida, no la plantilla. En Ansible es distinto: ahí [pones la expresión entre comillas](https://docs.ansible.com/projects/ansible/latest/reference_appendices/YAMLSyntax.html#gotchas), como en `dir: "{{ base }}/app"`.

## ¿Cómo compruebas el archivo antes de ejecutarlo?

| Archivo | Comando |
|---|---|
| Manifiesto de Kubernetes | `kubectl apply --dry-run=client -f deployment.yaml` |
| Archivo de Compose | [`docker compose config --quiet`](https://docs.docker.com/reference/cli/docker/compose/config/) |
| Playbook de Ansible | [`ansible-playbook --syntax-check site.yml`](https://docs.ansible.com/projects/ansible/latest/cli/ansible-playbook.html) |

Con `--dry-run=client`, kubectl [no envía el objeto](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_apply/). En nuestra prueba, aun así quería llegar a un clúster una vez que el YAML era válido. El error de YAML salió antes, sin clúster.

## ¿Por qué se rechaza un YAML válido?

Porque YAML solo comprueba la forma. `replica: 2` en lugar de `replicas: 2` es un YAML perfecto y un manifiesto equivocado.

Dos puntos también pueden colarse sin ningún error de YAML. Este job de GitLab se carga:

```yaml
build:
  script:
    - echo "Status: ok"   # BAD: loads, but not as a command
```

Un elemento de una lista puede iniciar un mapping nuevo, así que YAML lee una clave `echo "Status` con el valor `ok"`. GitLab te indica que [pongas entre comillas simples los comandos que contienen dos puntos](https://docs.gitlab.com/ci/yaml/script/#use-special-characters-with-script): `- 'echo "Status: ok"'`.

Nuestro convertidor no detecta estos casos. No comprueba ningún esquema ni renderiza plantillas: solo te dice si el texto es YAML y en qué se convierte. Para los pipelines, usa un validador que conozca el formato:

- el [validador de GitHub Actions](/es/github-actions-validator/) para los archivos de workflow
- el [validador de GitLab CI](/es/gitlab-ci-validator/) para `.gitlab-ci.yml`. Los posts sobre [cómo comprobar el archivo antes del push](/es/blog/validate-gitlab-ci-yml/) y sobre [errores comunes en GitLab CI](/es/blog/common-gitlab-ci-mistakes/) muestran lo que encuentra.

## Lista de comprobación

- Ningún `: ` dentro de un valor sin comillas, ni dos puntos al final.
- Cada clave empieza en la misma columna que sus vecinas.
- Cada clave tiene sus dos puntos y un espacio detrás.
- Ningún tabulador al principio de una línea.
- Las plantillas se renderizan antes de comprobarlas.

¿Sigues sin encontrarlo? Pega el archivo en el [convertidor JSON ↔ YAML](/es/json-yaml-converter/) y ve a la línea y la columna que nombra. Cuando lo convierta, lee el JSON: muestra lo que YAML ha entendido de verdad.

¿Cuál de las tres causas era la tuya?
