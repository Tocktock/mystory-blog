---
title: '[🌎elasticsearch] Kibana에서 배우는 _search와 match 사용법'
pubDate: 2021-01-13T08:57:23.946Z
updatedDate: 2026-12-12
description: 'Kibana Dev Tools에서 문서 네 개를 넣고 Elasticsearch로 dog를 검색합니다. URI 검색과 match를 써 보고 hits와 _score를 읽어 봅니다.'
heroImage: '../../../assets/heroes/elasticsearch-overview.png'
category: 'tech'
series: 'elasticsearch'
seriesOrder: 5
tags:
  - elasticsearch
  - kibana
---

---

- [Elasticsearch 가이드북 ✈](https://esbook.kimjmin.net/)

- [Elasticsearch 홈페이지 가기 ✈](https://www.elastic.co/kr/what-is/elasticsearch)

---

## 🧡 ElasticSearch 의 진정한 기능 Full Text Search!!

이번에는 ElasticSearch 를 쓰는 이유중 하나인 전문검색 (Full Text Search) 의 간단한 기능을 알아보고자 합니다.
이 부분에 대해서는 내용이 워낙 방대하다보니 제 글은 맛보기 용으로 생각해주시고 [Elasticsearch 가이드북](https://esbook.kimjmin.net/) 을 더 참고해주시면 감사하겠습니다.!

## 👓전문검색?

전문검색은 간단한 예시로 네이버의 검색, 구글의 검색 기능을 생각하시면 편합니다.
데이터베이스의 특징인 특정 단어의 포함 여부, 조건문의 기능과 유사하지만 특정 단어와의 상관관계에 대한 색인기능이 추가되어 있다고 생각하시면 됩니다.

글로만 읽어도 엄청 복잡합니다. 바로 예시 들어가겠습니다.
일단 ElasticSearch 와 Kibana 를 켜 주시고 Kibana DevTools 로 들어가주세요! 이전에 했으니 여러분 다 할 수 있습니다!

## 😂 일단 해보자!

먼저 지난번에 배운 [bulk](/records/elasticsearch/elasticsearch-bulk-kibana/)로 검색할 문서 네 개를 넣어 봅시다!
아래 예제는 Elasticsearch 7.17 기준입니다. 이미 `test` 인덱스를 쓰고 있다면 같은 ID의 문서를 덮어쓸 수 있으니, 실습용으로 비어 있는 인덱스를 사용해 주세요.

copy copy~

```http
POST _bulk?refresh=wait_for
{ "index" : { "_index" : "test", "_id" : "1" } }
{ "field1" : "i love my cute cat" }
{ "index" : { "_index" : "test", "_id" : "2" } }
{ "field1" : "my dog is so big" }
{ "index" : { "_index" : "test", "_id" : "3" } }
{ "field1" : "i am big" }
{ "index" : { "_index" : "test", "_id" : "4" } }
{ "field1" : "my girl friend is cute" }
```

`refresh=wait_for`를 붙였으니 요청이 끝나면 바로 검색할 수 있어요. 그럼 간단한 URI 검색부터!

```http
GET test/_search?q=dog
```

자 그럼 다음과 같은 결과가 나올겁니다!

```json
{
    "took" : 0,
    "timed_out" : false,
    "_shards" : {
        "total" : 1,
        "successful" : 1,
        "skipped" : 0,
        "failed" : 0
    },
    "hits" : {
        "total" : {
        "value" : 1,
        "relation" : "eq"
        },
        "max_score" : 1.1516262,
        "hits" : [
            {
                "_index" : "test",
                "_type" : "_doc",
                "_id" : "2",
                "_score" : 1.1516262,
                "_source" : {
                "field1" : "my dog is so big"
                }
            }
        ]
    }
}
```

`hits.total.value`가 1이네요. `hits.hits` 배열을 보면 "my dog is so big"이 들어 있는 2번 문서가 나옵니다. 검색 결과가 없을 때는 이 배열이 비어 있어요.

문서 안의 **\_score**는 검색어 "dog"와 얼마나 관련이 있는지를 나타내는 점수입니다. 정말 유용한 지표죠?

URI 검색은

```http
GET <index>/_search?q=<value>
```

와 같은 형태의 검색을 말합니다. Request Body 에 옵션을 붙여서 더 자세한 검색이 가능합니다.
다음 명령어는 test 인덱스의 field1 의 필드에서만 "dog" 를 검색하는 기능입니다.

```http
GET test/_search
{
    "query": {
        "match": {
            "field1": "dog"
        }
    }
}
```

처음에 넣은 문서 네 개를 모두 보고 싶다면 `match_all`로 검색해 보세요!

```http
GET test/_search
{
    "query":{
        "match_all":{ }
    }
}
```

---

자자자 기본적인 기능을 배웠습니다.

다음에는 좀더 심화내용을 배워봅시다! 다음 내용을 보기 전에 커피 스윽~ 스트레칭 쭈욱 하고 오세용~🧡🧡
