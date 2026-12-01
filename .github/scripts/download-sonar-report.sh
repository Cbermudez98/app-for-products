#!/usr/bin/env bash
# Descarga el análisis del pull request: quality gate, métricas, issues y hotspots
set -euo pipefail

output="$1"
host="https://sonarcloud.io"
project="$(sed -n 's/^sonar\.projectKey=//p' sonar-project.properties | tr -d '\r')"
metrics="bugs,vulnerabilities,code_smells,security_hotspots,coverage,new_coverage,duplicated_lines_density,ncloc"
page_size=500
max_pages=20

mkdir -p "$output"

get() {
  local path="$1" file="$2"
  shift 2
  curl --fail --silent --show-error --get --retry 3 --max-time 30 \
    --header "Authorization: Bearer ${SONAR_TOKEN}" \
    --data-urlencode "pullRequest=${PULL_REQUEST}" \
    "$@" \
    --output "${output}/${file}" \
    "${host}${path}"
}

get_pages() {
  local path="$1" name="$2" page=1 total
  shift 2
  while [[ "$page" -le "$max_pages" ]]; do
    get "$path" "${name}-${page}.json" "$@" \
      --data-urlencode "ps=${page_size}" --data-urlencode "p=${page}"
    total="$(jq -r '.paging.total' "${output}/${name}-${page}.json")"
    [[ $((page * page_size)) -lt "$total" ]] || break
    page=$((page + 1))
  done
}

get /api/qualitygates/project_status quality-gate.json \
  --data-urlencode "projectKey=${project}"
get /api/measures/component measures.json \
  --data-urlencode "component=${project}" --data-urlencode "metricKeys=${metrics}"
get_pages /api/issues/search issues \
  --data-urlencode "componentKeys=${project}" --data-urlencode "resolved=false"
get_pages /api/hotspots/search hotspots \
  --data-urlencode "projectKey=${project}"

jq -r '"Quality gate: " + .projectStatus.status' "${output}/quality-gate.json" \
  >> "${GITHUB_STEP_SUMMARY:-/dev/stdout}"
