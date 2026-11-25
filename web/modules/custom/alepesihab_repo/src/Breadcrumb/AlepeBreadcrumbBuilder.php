<?php

namespace Drupal\alepesihab_repo\Breadcrumb;

use Drupal\Core\Breadcrumb\Breadcrumb;
use Drupal\Core\Breadcrumb\BreadcrumbBuilderInterface;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\Link;
use Drupal\Core\Routing\RouteMatchInterface;
use Drupal\Core\Url;
use Drupal\node\NodeInterface;
use Drupal\pathauto\AliasCleanerInterface;
use Drupal\taxonomy\TermInterface;

class AlepeBreadcrumbBuilder implements BreadcrumbBuilderInterface {

  protected EntityTypeManagerInterface $entityTypeManager;
  protected AliasCleanerInterface $aliasCleaner;

  public function __construct(
    EntityTypeManagerInterface $entityTypeManager,
    AliasCleanerInterface $aliasCleaner
  ) {
    $this->entityTypeManager = $entityTypeManager;
    $this->aliasCleaner = $aliasCleaner;
  }

  public function applies(RouteMatchInterface $route_match): bool {
    $route_name = $route_match->getRouteName();

    if ($route_name === 'view.repositorio.page_all' || $route_name === 'view.repositorio.page_1') {
      return TRUE;
    }

    if ($route_name === 'entity.node.canonical') {
      $node = $route_match->getParameter('node');
      if ($node instanceof NodeInterface) {
        $bundle = $node->bundle();
        return in_array($bundle, ['it', 'pop', 'dp'], TRUE);
      }
    }

    if ($route_name === 'entity.taxonomy_term.canonical') {
      $term = $route_match->getParameter('taxonomy_term');
      if ($term instanceof TermInterface && $term->bundle() === 'programas') {
        return TRUE;
      }
    }

    return FALSE;
  }

  public function build(RouteMatchInterface $route_match): Breadcrumb {
    $breadcrumb = new Breadcrumb();
    $breadcrumb->addCacheContexts(['route', 'url.path', 'user.node_grants:view']);

    $breadcrumb->addLink(Link::fromTextAndUrl('Início', Url::fromRoute('<front>')));

    $repo_url = Url::fromUserInput('/repo');
    $breadcrumb->addLink(Link::fromTextAndUrl('Repositório', $repo_url));

    $route_name = $route_match->getRouteName();

    if ($route_name === 'view.repositorio.page_1') {
      $arg_0 = $route_match->getParameter('arg_0');
      if ($arg_0 && $arg_0 !== '*') {
        $term = $this->loadTermBySlug($arg_0);
        if ($term) {
          $breadcrumb->addCacheableDependency($term);
          $clean = $this->aliasCleaner->cleanString($term->label());
          $breadcrumb->addLink(Link::fromTextAndUrl($term->label(), Url::fromUserInput('/' . $clean)));
        }
        else {
          $breadcrumb->addLink(Link::fromTextAndUrl(ucwords(str_replace(['-', '_'], ' ', $arg_0)), Url::fromUserInput('/' . $arg_0)));
        }
      }
    }
    elseif ($route_name === 'entity.node.canonical') {
      $node = $route_match->getParameter('node');
      if ($node instanceof NodeInterface) {
        $term = NULL;

        if ($node->hasField('field_taxonomia') && !$node->get('field_taxonomia')->isEmpty()) {
          $term = $node->get('field_taxonomia')->entity;
        }
        elseif ($node->bundle() === 'it' && $node->hasField('field_pop_link') && !$node->get('field_pop_link')->isEmpty()) {
          foreach ($node->get('field_pop_link') as $item) {
            $parent_dp = $item->entity;
            if ($parent_dp instanceof NodeInterface && $parent_dp->hasField('field_taxonomia') && !$parent_dp->get('field_taxonomia')->isEmpty()) {
              $term = $parent_dp->get('field_taxonomia')->entity;
              break;
            }
          }
        }
        elseif (in_array($node->bundle(), ['pop', 'dp'], TRUE) && $node->hasField('field_its_relevantes') && !$node->get('field_its_relevantes')->isEmpty()) {
          $it_node = $node->get('field_its_relevantes')->entity;
          if ($it_node instanceof NodeInterface && $it_node->hasField('field_taxonomia') && !$it_node->get('field_taxonomia')->isEmpty()) {
            $term = $it_node->get('field_taxonomia')->entity;
          }
        }

        if ($term instanceof TermInterface) {
          $breadcrumb->addCacheableDependency($term);
          $clean = $this->aliasCleaner->cleanString($term->label());
          $breadcrumb->addLink(Link::fromTextAndUrl($term->label(), Url::fromUserInput('/' . $clean)));
        }

        $breadcrumb->addCacheableDependency($node);
        $breadcrumb->addLink(Link::fromTextAndUrl($node->label(), $node->toUrl()));
      }
    }
    elseif ($route_name === 'entity.taxonomy_term.canonical') {
      $term = $route_match->getParameter('taxonomy_term');
      if ($term instanceof TermInterface && $term->bundle() === 'programas') {
        $breadcrumb->addCacheableDependency($term);
        $clean = $this->aliasCleaner->cleanString($term->label());
        $breadcrumb->addLink(Link::fromTextAndUrl($term->label(), Url::fromUserInput('/' . $clean)));
      }
    }

    return $breadcrumb;
  }

  protected function loadTermBySlug(string $slug): ?TermInterface {
    $terms = $this->entityTypeManager->getStorage('taxonomy_term')->loadByProperties(['vid' => 'programas']);
    foreach ($terms as $term) {
      $clean = $this->aliasCleaner->cleanString($term->label());
      if (strcasecmp($clean, $slug) === 0 || strcasecmp($term->label(), $slug) === 0) {
        return $term;
      }
    }
    return NULL;
  }

}
