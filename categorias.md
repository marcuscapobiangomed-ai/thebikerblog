---
layout: default
title: "Artigos e Categorias de Ciclismo Técnico"
description: "Explore todos os guias técnicos, reviews verificados, comparativos e análises de equipamento do TheBiker Blog organizados por categoria."
permalink: /categorias/
last_modified_at: 2026-12-25
image: "/assets/img/brand/hero-road-culture-1600x900.webp"
image_alt: "Guias técnicos, reviews e comparativos de ciclismo do TheBiker Blog"
redirect_from:
  - /corridas/
  - /corridas/detalhes/
---

<div class="page-layout">
  <div class="container page-grid">
    <div class="content-area">
      <h1 class="page-title">Categorias</h1>
      <div class="page-title-underline"></div>

      {% assign published_posts = site.posts | where_exp: "p", "p.status != 'draft'" | sort: "date" | reverse %}
      {% assign canonical_categories = "comparativos|Comparativos|comparativo,comparativos||guia-de-compra|Guias de Compra|guia-de-compra,guias-de-compra||guia-tecnico|Guias Técnicos|guia-tecnico,guias-tecnicos||reviews|Reviews|reviews||guia-turistico|Rotas e Estradas|guia-turistico||noticias|Notícias|noticia,noticias" | split: "||" %}
      {% for entry in canonical_categories %}
        {% assign parts = entry | split: "|" %}
        {% assign anchor = parts[0] %}
        {% assign category_label = parts[1] %}
        {% assign aliases = parts[2] | split: "," %}
        {% assign has_posts = false %}
        {% for post in published_posts %}
          {% if aliases contains post.category %}
            {% assign has_posts = true %}
            {% break %}
          {% endif %}
        {% endfor %}
        {% if has_posts %}
        <section class="category-section">
          <h2 id="{{ anchor }}" class="category-section-title">{{ category_label }}</h2>
          <div class="category-posts">
            {% for post in published_posts %}
              {% if aliases contains post.category %}
                <a href="{{ site.baseurl }}{{ post.url }}" class="news-item">
                  <div class="news-thumb">
                    {% assign preview_image = post.thumbnail | default: post.image %}
                    {% if preview_image and preview_image != "/assets/img/logo.svg" %}
                      <img src="{{ site.baseurl }}{{ preview_image }}" alt="{{ post.image_alt | default: post.title | escape }}" width="176" height="120" loading="lazy" decoding="async">
                    {% else %}
                      {% case post.category %}
                        {% when "reviews" %}{% assign fb = "reviews" %}
                        {% when "comparativo", "comparativos" %}{% assign fb = "comparativos" %}
                        {% when "guia-de-compra", "guias-de-compra" %}{% assign fb = "guias" %}
                        {% when "guia-tecnico", "guias-tecnicos" %}{% assign fb = "guias" %}
                        {% else %}{% assign fb = "default" %}
                      {% endcase %}
                      <div class="news-thumb-fallback" aria-hidden="true">
                        <img src="{{ site.baseurl }}/assets/img/fallbacks/{{ fb }}.svg" alt="" loading="lazy">
                      </div>
                    {% endif %}
                  </div>
                  <div>
                    <div class="news-title">{{ post.title }}</div>
                    <div class="news-date">{{ post.date | date: "%d %b %Y" | downcase }}</div>
                  </div>
                </a>
              {% endif %}
            {% endfor %}
          </div>
        </section>
        {% endif %}
      {% endfor %}
    </div>

    {% include sidebar.html %}
  </div>
</div>
