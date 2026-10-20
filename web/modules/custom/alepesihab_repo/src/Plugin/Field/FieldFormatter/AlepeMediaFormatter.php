<?php

namespace Drupal\alepesihab_repo\Plugin\Field\FieldFormatter;

use Drupal\Core\Field\Attribute\FieldFormatter;
use Drupal\Core\Field\FieldItemListInterface;
use Drupal\Core\StringTranslation\TranslatableMarkup;
use Drupal\Core\Template\Attribute;
use Drupal\Core\Url;
use Drupal\file\Plugin\Field\FieldFormatter\FileFormatterBase;

#[FieldFormatter(
  id: 'alepesihab_media',
  label: new TranslatableMarkup('Mídia Adaptativa (Imagem e Vídeo)'),
  description: new TranslatableMarkup('Exibe arquivos como imagem ou vídeo de acordo com o tipo MIME.'),
  field_types: [
    'file',
  ],
)]
class AlepeMediaFormatter extends FileFormatterBase {

  public function viewElements(FieldItemListInterface $items, $langcode): array {
    $elements = [];

    foreach ($this->getEntitiesToView($items, $langcode) as $delta => $file) {
      $mime = $file->getMimeType();
      $uri = $file->getFileUri();
      $url = \Drupal::service('file_url_generator')->generateAbsoluteString($uri);
      $item = $file->_referringItem;
      $alt = !empty($item->description) ? $item->description : $file->getFilename();

      if (str_starts_with($mime, 'image/')) {
        $elements[$delta] = [
          '#type' => 'container',
          '#attributes' => [
            'class' => ['alepesihab-media-item', 'alepesihab-media-item--image'],
          ],
          'link' => [
            '#type' => 'link',
            '#title' => [
              '#theme' => 'image',
              '#uri' => $uri,
              '#alt' => $alt,
              '#title' => $alt,
              '#attributes' => [
                'class' => ['alepesihab-media-img'],
                'loading' => 'lazy',
              ],
            ],
            '#url' => Url::fromUri($url, [
              'attributes' => [
                'target' => '_blank',
                'rel' => 'noopener noreferrer',
                'class' => ['alepesihab-media-lightbox-trigger'],
                'title' => 'Clique para ver a imagem em tamanho real',
              ],
            ]),
          ],
          '#cache' => [
            'tags' => $file->getCacheTags(),
          ],
        ];

        if (!empty($item->description)) {
          $elements[$delta]['caption'] = [
            '#type' => 'container',
            '#attributes' => [
              'class' => ['alepesihab-media-caption'],
            ],
            'content' => [
              '#markup' => htmlspecialchars($item->description, ENT_QUOTES, 'UTF-8'),
            ],
          ];
        }
      }
      elseif (str_starts_with($mime, 'video/')) {
        $elements[$delta] = [
          '#type' => 'container',
          '#attributes' => [
            'class' => ['alepesihab-media-item', 'alepesihab-media-item--video'],
          ],
          'video' => [
            '#theme' => 'file_video',
            '#attributes' => new Attribute([
              'controls' => 'controls',
              'class' => ['alepesihab-media-video-player'],
              'preload' => 'metadata',
            ]),
            '#files' => [
              [
                'file' => $file,
                'source_attributes' => new Attribute([
                  'src' => $url,
                  'type' => $mime,
                ]),
              ],
            ],
          ],
          '#cache' => [
            'tags' => $file->getCacheTags(),
          ],
        ];
      }
      elseif (str_starts_with($mime, 'audio/')) {
        $elements[$delta] = [
          '#type' => 'container',
          '#attributes' => [
            'class' => ['alepesihab-media-item', 'alepesihab-media-item--audio'],
          ],
          'audio' => [
            '#theme' => 'file_audio',
            '#attributes' => new Attribute([
              'controls' => 'controls',
              'class' => ['alepesihab-media-audio-player'],
            ]),
            '#files' => [
              [
                'file' => $file,
                'source_attributes' => new Attribute([
                  'src' => $url,
                  'type' => $mime,
                ]),
              ],
            ],
          ],
          '#cache' => [
            'tags' => $file->getCacheTags(),
          ],
        ];
      }
      else {
        $elements[$delta] = [
          '#type' => 'container',
          '#attributes' => [
            'class' => ['alepesihab-media-item', 'alepesihab-media-item--file'],
          ],
          'link' => [
            '#type' => 'link',
            '#title' => !empty($item->description) ? $item->description : $file->getFilename(),
            '#url' => Url::fromUri($url, [
              'attributes' => [
                'target' => '_blank',
                'rel' => 'noopener noreferrer',
                'class' => ['alepesihab-file-download-link'],
              ],
            ]),
          ],
          '#cache' => [
            'tags' => $file->getCacheTags(),
          ],
        ];
      }
    }

    return $elements;
  }

}
