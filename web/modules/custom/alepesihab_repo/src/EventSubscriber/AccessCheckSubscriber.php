<?php

namespace Drupal\alepesihab_repo\EventSubscriber;

use Drupal\Core\Messenger\MessengerInterface;
use Drupal\Core\Path\PathMatcherInterface;
use Drupal\Core\Routing\RouteMatchInterface;
use Drupal\Core\Session\AccountProxyInterface;
use Drupal\Core\Url;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\KernelEvents;

class AccessCheckSubscriber implements EventSubscriberInterface {

  protected AccountProxyInterface $currentUser;
  protected PathMatcherInterface $pathMatcher;
  protected RouteMatchInterface $routeMatch;
  protected MessengerInterface $messenger;

  public function __construct(
    AccountProxyInterface $currentUser,
    PathMatcherInterface $pathMatcher,
    RouteMatchInterface $routeMatch,
    MessengerInterface $messenger
  ) {
    $this->currentUser = $currentUser;
    $this->pathMatcher = $pathMatcher;
    $this->routeMatch = $routeMatch;
    $this->messenger = $messenger;
  }

  public static function getSubscribedEvents(): array {
    return [
      KernelEvents::REQUEST => ['checkAnonymousAccess', 30],
    ];
  }

  public function checkAnonymousAccess(RequestEvent $event): void {
    if (!$event->isMainRequest()) {
      return;
    }

    if ($this->currentUser->isAuthenticated()) {
      return;
    }

    $path = $event->getRequest()->getPathInfo();

    if (
      str_starts_with($path, '/user/login') ||
      str_starts_with($path, '/user/password') ||
      str_starts_with($path, '/user/reset') ||
      str_starts_with($path, '/user/logout') ||
      $path === '/user'
    ) {
      return;
    }

    if (
      str_starts_with($path, '/sites/') ||
      str_starts_with($path, '/core/') ||
      str_starts_with($path, '/modules/') ||
      str_starts_with($path, '/themes/') ||
      $path === '/robots.txt' ||
      $path === '/favicon.ico'
    ) {
      return;
    }

    $this->messenger->addWarning('Você precisa fazer login para acessar esta página.');
    $login_url = Url::fromRoute('user.login', [], [
      'query' => ['destination' => $path],
    ])->toString();

    $response = new RedirectResponse($login_url);
    $event->setResponse($response);
  }

}
