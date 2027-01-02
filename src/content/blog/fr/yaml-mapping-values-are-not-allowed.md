---
title: "YAML : mapping values are not allowed in this context"
description: "Mapping values are not allowed in this context : YAML a trouvé un deux-points là où il n'en attendait pas. Causes courantes, ligne en faute et correctifs."
pubDate: 2027-01-01
tags: ["yaml", "debugging", "devops"]
lang: fr
translationOf: "yaml-mapping-values-are-not-allowed"
relatedTool:
  name: "JSON ↔ YAML Converter"
  href: "/json-yaml-converter"
---

![Un court fichier YAML avec la ligne a: b: c. Le second deux-points est entouré, et une flèche le désigne](/blog/yaml-mapping-values-are-not-allowed-hero.svg)
<!-- keywords: primary: mapping values are not allowed in this context (10 suggestions) | secondaries: mapping values are not allowed here, found character that cannot start any token, did not find expected key | source: Google autocomplete and Stack Overflow question 56612042 (2027-01-01) -->
<!-- insight: the column points at the colon, not at the mistake: PyYAML, Docker Compose and our converter name the same line and column, kubectl names only the line, leaves it out on line 1 and counts from the start of the document in a file with --- | samples run: 2027-01-02 -->

Vous ajoutez un label à un manifeste, vous lancez `kubectl apply`, et rien n'est appliqué :

```text
error: error parsing deployment.yaml: error converting YAML to JSON: yaml: line 5: mapping values are not allowed in this context
```

La ligne 5 contient `labels:`. Le mot est bien écrit et le deux-points est à sa place. L'analyseur veut dire autre chose : à cet endroit du fichier, aucun deux-points n'était permis.

> **TL;DR**
>
> - YAML a trouvé un deux-points suivi d'une espace, ou de la fin de la ligne, là où aucune nouvelle clé ne peut commencer.
> - Trois fautes en sont la cause : un deux-points dans une valeur sans guillemets, une ligne trop indentée, et un deux-points ou une espace qui manque à la ligne du dessus.
> - Allez à la ligne et à la colonne indiquées. Si cette ligne semble correcte, lisez celle **du dessus**.
> - Mettez la valeur entre guillemets, ou alignez la clé sur ses voisines.

## Que signifie « mapping values are not allowed in this context » ?

Un mapping est le mot de YAML pour une liste de paires `key: value` (clé et valeur). La valeur est ce qui suit un deux-points et une espace. Le message se lit donc ainsi : « J'ai trouvé `: ` ici, mais je ne suis pas à un endroit où une clé peut se trouver. »

Le plus souvent, l'analyseur est encore en train de lire la valeur précédente. YAML a une règle stricte pour les valeurs sans guillemets : elles [ne doivent jamais contenir un deux-points suivi d'une espace](https://yaml.org/spec/1.2.2/#733-plain-style). Quand c'est le cas, l'analyseur ne peut pas distinguer votre texte d'une nouvelle clé, et il s'arrête.

Chaque programme affiche la même faute avec ses propres mots :

| Programme | Ce qu'il affiche |
|---|---|
| kubectl 1.36.1 | `yaml: line 2: mapping values are not allowed in this context` |
| Docker Compose 5.3.1 | `go-yaml load error in scanner at L2.C20: mapping values are not allowed in this context` |
| PyYAML 6.0.3, `yaml.safe_load` | `mapping values are not allowed here` … `line 2, column 20` |
| PyYAML avec sa bibliothèque C | `mapping values are not allowed in this context` … `line 2, column 20` |

La phrase vient de la bibliothèque C [LibYAML](https://github.com/yaml/libyaml/blob/master/src/scanner.c) et de son [équivalent en Go](https://github.com/yaml/go-yaml/blob/main/internal/libyaml/scanner.go). L'analyseur propre à PyYAML dit [« here »](https://github.com/yaml/pyyaml/blob/main/lib/yaml/scanner.py) au lieu de « in this context ». La cause est la même.

## Comment trouver la ligne ?

La ligne et la colonne désignent le deux-points qui n'a pas pu être accepté. C'est là que l'analyseur a renoncé, et ce n'est pas toujours là que vous avez fait la faute. Vérifiez dans cet ordre :

1. **La ligne indiquée.** Sa valeur contient-elle un second `: ` ? C'est la cause 1.
2. **Son indentation.** Est-elle plus en retrait que la ligne du dessus, alors que celle-ci a déjà une valeur ? C'est la cause 2.
3. **La ligne du dessus.** Y manque-t-il un deux-points, ou l'espace qui le suit ? C'est la cause 3.

kubectl demande une attention particulière. Il ne donne pas de colonne, et il ne donne aucune ligne si la faute est à la ligne 1. Dans un fichier à plusieurs documents, il compte depuis le début du document et non depuis le haut du fichier. Nous avons placé la faute à la ligne 6 d'un fichier dont le second document commence après la ligne 2, et kubectl a répondu `line 4`.

Si votre outil ne nomme qu'une ligne, collez le fichier dans le [JSON ↔ YAML Converter](/fr/json-yaml-converter/). Il montre la ligne et la colonne, et il fonctionne dans votre navigateur : le fichier n'est pas envoyé.

## Cause 1 : y a-t-il un deux-points dans la valeur ?

C'est celle que vous rencontrez dans les noms d'étapes, les messages de log et les commandes shell :

```yaml
name: api
description: Deploy: prod   # BAD
```

Tout ce qui suit `description: ` est une seule valeur sans guillemets, et elle contient `: `. Le convertisseur le signale ainsi :

```text
A plain value cannot contain ": " — at line 2, column 20. Wrap the value in quotes, e.g. msg: "hello: world".
```

C'est-à-dire : une valeur simple ne peut pas contenir de deux-points suivi d'une espace. Sous cette ligne, il cite aussi la phrase de cette page, pour que vous puissiez faire le lien. Mettez donc la valeur entre guillemets :

```yaml
name: api
description: "Deploy: prod"   # FIXED
```

Une commande est plus difficile à repérer, car elle a déjà des guillemets. Ils n'aident pas, puisqu'ils commencent au milieu de la valeur :

```yaml
steps:
  - run: echo "Status: ok"   # BAD
```

Utilisez un bloc avec `|`. À l'intérieur, les deux-points et les guillemets sont du texte ordinaire :

```yaml
steps:
  - run: |   # FIXED
      echo "Status: ok"
```

Un deux-points à la **fin** d'une valeur est la même faute : `title: Note:` échoue à la colonne 12. La documentation d'Ansible donne [`windows_drive: c:`](https://docs.ansible.com/projects/ansible/latest/reference_appendices/YAMLSyntax.html#gotchas) en exemple.

Un deux-points *sans* espace après lui ne pose pas de problème ; inutile donc de tout mettre entre guillemets. Les règles de YAML [le permettent exprès](https://yaml.org/spec/1.2.2/#742-flow-mappings), pour les adresses web et les heures :

```yaml
url: http://example.com:8080/x
image: nginx:1.27
path: C:\data
```

> **Piège :** les heures sans guillemets se chargent, mais pas partout comme du texte. PyYAML lit `at: 12:30` comme le nombre 750. Notre convertisseur garde le texte `12:30`. Mettez les heures entre guillemets.

## Cause 2 : la ligne est-elle trop indentée ?

Voici le manifeste du début :

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
    labels:   # BAD
      app: api
```

`name` a déjà sa valeur, `api`. Une ligne plus en retrait juste après ne peut pas être un enfant de `name` ; l'analyseur la lit donc comme la suite du texte de la même valeur : `api labels`. Puis il tombe sur le deux-points. Notre convertisseur appelle cela `Bad indentation of a mapping entry — at line 5, column 11.`, soit une mauvaise indentation d'une entrée de mapping.

Alignez la clé sur ses voisines :

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  labels:   # FIXED
    app: api
```

Les fichiers Compose cassent de la même façon quand `ports:` glisse trop à droite :

```yaml
services:
  web:
    image: nginx
      ports:   # BAD
        - "80:80"
```

Déplacez `ports:` et sa liste de deux espaces vers la gauche, pour que la clé commence sous `image:`.

Un texte long pose le même problème. Si une description s'étend sur deux lignes et que la seconde contient `: `, utilisez `>-`. Il réunit les lignes en une seule valeur :

```yaml
description: >-   # FIXED
  first line
  second: line
```

## Cause 3 : la faute est-elle à la ligne du dessus ?

Ici, la ligne indiquée est correcte ; c'est pourquoi cette cause est la plus longue à trouver.

Un deux-points manquant :

```yaml
spec
  replicas: 2   # BAD: reported here, but the colon is missing after spec
```

Une espace manquante après le deux-points :

```yaml
server:
  host:localhost
  port: 8080   # BAD: reported here, but the space is missing after host:
```

Sans l'espace, `host:localhost` n'est pas une clé et une valeur. C'est un seul morceau de texte, exactement comme les règles de YAML le décrivent pour [`a:1`](https://yaml.org/spec/1.2.2/#742-flow-mappings). L'analyseur s'attend à ce que ce texte continue, et il ne remarque le problème qu'au deux-points suivant. Réparez la ligne du dessus, et l'erreur disparaît :

```yaml
server:
  host: localhost   # FIXED
  port: 8080
```

## Et si le message est un peu différent ?

Ces messages viennent de fautes semblables :

| Message | Ligne typique | Correctif |
|---|---|---|
| `found character that cannot start any token` (un caractère qui ne peut rien commencer) | Une tabulation au début d'une ligne | Utilisez des espaces. YAML [interdit les tabulations dans l'indentation](https://yaml.org/spec/1.2.2/#61-indentation-spaces) |
| Le même message | `user: @alice`, ou une valeur qui commence par un accent grave | Mettez-la entre guillemets. Les deux caractères sont [réservés](https://yaml.org/spec/1.2.2/#53-indicator-characters) |
| `did not find expected key` (une clé était attendue) | `cmd: "echo" hi` | Mettez toute la valeur entre guillemets : `cmd: '"echo" hi'` |
| `invalid map key` (kubectl), `found unhashable key` (PyYAML) : la clé n'est pas valide | `image: {{ .Values.image }}` | Voir plus bas |

Pour certaines d'entre elles, kubectl nomme la ligne qui précède la vraie. Avec une clé indentée comme les éléments de liste au-dessus d'elle, PyYAML désignait la ligne 3 et kubectl disait `line 2`.

## Pourquoi un template Helm échoue-t-il ?

Un fichier du dossier `templates/` d'un chart n'est pas encore du YAML. En YAML, `{` ouvre un mapping ; `{{ .Values.image }}` est donc lu comme un mapping dans un mapping. Notre convertisseur le dit directement :

```text
{{ .Values.image }} is a template placeholder, not YAML — at line 1, column 8. Render the template first (for a Helm chart: helm template), or put the whole value in single quotes to keep the placeholder as text.
```

Lancez d'abord [`helm template`](https://helm.sh/docs/helm/helm_template/) et vérifiez sa sortie, pas le template. Avec Ansible, c'est différent : on y [met l'expression entre guillemets](https://docs.ansible.com/projects/ansible/latest/reference_appendices/YAMLSyntax.html#gotchas), comme dans `dir: "{{ base }}/app"`.

## Comment vérifier le fichier avant de l'exécuter ?

| Fichier | Commande |
|---|---|
| Manifeste Kubernetes | `kubectl apply --dry-run=client -f deployment.yaml` |
| Fichier Compose | [`docker compose config --quiet`](https://docs.docker.com/reference/cli/docker/compose/config/) |
| Playbook Ansible | [`ansible-playbook --syntax-check site.yml`](https://docs.ansible.com/projects/ansible/latest/cli/ansible-playbook.html) |

Avec `--dry-run=client`, kubectl [n'envoie pas l'objet](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_apply/). Dans notre essai, il voulait tout de même joindre un cluster une fois le YAML valide. L'erreur YAML, elle, arrivait avant, sans cluster.

## Pourquoi un YAML valide est-il quand même refusé ?

Parce que YAML ne vérifie que la forme. `replica: 2` au lieu de `replicas: 2` est du YAML parfait et un manifeste faux.

Un deux-points peut aussi passer sans la moindre erreur YAML. Ce job GitLab se charge :

```yaml
build:
  script:
    - echo "Status: ok"   # BAD: loads, but not as a command
```

Un élément de liste peut ouvrir un nouveau mapping ; YAML lit donc une clé `echo "Status` avec la valeur `ok"`. GitLab recommande de [mettre les commandes qui contiennent un deux-points entre guillemets simples](https://docs.gitlab.com/ci/yaml/script/#use-special-characters-with-script) : `- 'echo "Status: ok"'`.

Notre convertisseur ne repère pas ces fautes. Il ne contrôle aucun schéma et ne traite aucun template : il vous dit seulement si le texte est du YAML, et ce qu'il devient. Pour les pipelines, prenez un vérificateur qui connaît le format :

- le [GitHub Actions Validator](/fr/github-actions-validator/) pour les fichiers de workflow
- le [GitLab CI Validator](/fr/gitlab-ci-validator/) pour `.gitlab-ci.yml`. Les articles sur [la vérification du fichier avant le push](/fr/blog/validate-gitlab-ci-yml/) et sur [les erreurs GitLab CI courantes](/fr/blog/common-gitlab-ci-mistakes/) montrent ce qu'il trouve.

## Liste de contrôle

- Aucun `: ` dans une valeur sans guillemets, et aucun deux-points à sa fin.
- Chaque clé commence à la même colonne que ses voisines.
- Chaque clé a son deux-points, suivi d'une espace.
- Aucune tabulation au début d'une ligne.
- Les templates sont rendus avant la vérification.

Toujours bloqué ? Collez le fichier dans le [JSON ↔ YAML Converter](/fr/json-yaml-converter/) et allez à la ligne et à la colonne qu'il indique. Une fois la conversion réussie, lisez le JSON : il montre ce que YAML a réellement compris.

Laquelle des trois causes était la vôtre ?
