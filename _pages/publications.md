---
layout: page
permalink: /research/
title: Research
description:
nav: true
nav_order: 2
---

<p style="font-size: 0.9em; color: gray; margin-bottom: 0.5rem;">* Corresponding Author</p>

## Revise and Resubmit

<div class="publications">
{% bibliography --query @unpublished --group_by none %}
</div>

---

## Published Papers

<div class="publications">
{% bibliography --query @article --group_by none %}
</div>

---

## Working Papers

{% for group in site.data.working_papers %}
**{{ group.status }}**

{% for paper in group.papers %}- **{{ paper.title }}** ({{ paper.with }})
{% endfor %}
{% endfor %}
---

## Grants, Certificates & Awards

<table class="table table-sm table-borderless">
  <thead>
    <tr>
      <th>Category</th>
      <th>Details</th>
    </tr>
  </thead>
  <tbody>
    {% for item in site.data.grants %}
    <tr>
      <td><strong>{{ item.category }}</strong></td>
      <td><strong>{{ item.title }}</strong><br>{{ item.details }}</td>
    </tr>
    {% endfor %}
  </tbody>
</table>
