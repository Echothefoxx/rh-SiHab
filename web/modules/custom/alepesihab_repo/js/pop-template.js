/**
 * @file
 * POP / DP Template behaviors for edit forms.
 * Enforces uneditable field titles/headers, smooth text editing beside them,
 * and automatically synchronizes linked ITs and external links into Section 7.
 */

(function (Drupal) {
  'use strict';

  function isProtectedElement(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    return (
      el.classList.contains('pop-field-label') ||
      el.classList.contains('pop-header-title-cell') ||
      el.classList.contains('pop-header-logo-cell') ||
      el.classList.contains('pop-box-header') ||
      el.matches('.pop-header-subject-cell strong') ||
      el.matches('.pop-header-meta-cell strong') ||
      el.matches('.pop-approval-table strong') ||
      el.matches('.pop-version-table th') ||
      el.matches('.pop-approval-table th') ||
      el.getAttribute('contenteditable') === 'false'
    );
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  function protectElements(root) {
    if (!root) return;

    // 0. Remove signature / approval box from bottom
    const approvalBoxes = root.querySelectorAll('.pop-approval-box');
    approvalBoxes.forEach((box) => box.remove());

    // 1. Header title cell: ensure header text matches document type and is uneditable
    const titleCells = root.querySelectorAll('.pop-header-title-cell');
    titleCells.forEach((cell) => {
      cell.setAttribute('contenteditable', 'false');
      cell.setAttribute('tabindex', '-1');
      cell.style.userSelect = 'none';
      cell.style.webkitUserSelect = 'none';

      const table = cell.closest('table');
      const isIt = (root.classList && root.classList.contains('it-template')) ||
                   (cell.closest && cell.closest('.it-template')) ||
                   document.querySelector('form.node-it-form, form.node-it-edit-form') ||
                   document.body.classList.contains('page-node-type-it') ||
                   /instru[çc][ãa]o\s+de\s+trabalho/i.test(cell.textContent) ||
                   (table && /C[ÓO]D\.\s*POP\s*REL\./i.test(table.textContent));

      if (isIt) {
        cell.textContent = 'INSTRUÇÃO DE TRABALHO - IT';
      } else if (/procedimento\s+operacional\s+padr[ãa]o\s*-\s*pop/i.test(cell.textContent) ||
                 (root.classList && root.classList.contains('dp-template')) ||
                 (cell.closest && cell.closest('.dp-template')) ||
                 document.querySelector('form.node-dp-form, form.node-dp-edit-form, form.node-pop-form, form.node-pop-edit-form')) {
        cell.textContent = 'DESCRIÇÃO DE PROCEDIMENTO - DP';
      }
    });

    // 2. Logo cell
    const logoCells = root.querySelectorAll('.pop-header-logo-cell');
    logoCells.forEach((cell) => {
      cell.setAttribute('contenteditable', 'false');
      cell.setAttribute('tabindex', '-1');
      cell.style.userSelect = 'none';
      cell.style.webkitUserSelect = 'none';
    });

    // 3. Section box headers
    const boxHeaders = root.querySelectorAll('.pop-box-header');
    boxHeaders.forEach((header) => {
      header.setAttribute('contenteditable', 'false');
      header.setAttribute('tabindex', '-1');
      header.style.userSelect = 'none';
      header.style.webkitUserSelect = 'none';
    });

    // 4. Table headers
    const ths = root.querySelectorAll('.pop-version-table th, .pop-approval-table th');
    ths.forEach((th) => {
      th.setAttribute('contenteditable', 'false');
      th.setAttribute('tabindex', '-1');
      th.style.userSelect = 'none';
      th.style.webkitUserSelect = 'none';
    });

    // 5. Field labels in subject, meta, and approval cells (e.g. "TÍTULO:", "CÓDIGO:", etc.)
    const labels = root.querySelectorAll(
      '.pop-header-subject-cell strong, .pop-header-meta-cell strong, .pop-approval-table strong, .pop-field-label'
    );
    labels.forEach((label) => {
      label.classList.add('pop-field-label');
      label.setAttribute('contenteditable', 'false');
      label.setAttribute('tabindex', '-1');
      label.style.userSelect = 'none';
      label.style.webkitUserSelect = 'none';
      label.style.cursor = 'default';

      // Ensure there is editable content directly after the label
      let next = label.nextSibling;
      if (!next) {
        const textNode = document.createTextNode(' ');
        label.parentNode.appendChild(textNode);
      }
    });
  }

  function syncHeader(root) {
    if (!root) return;

    // 1. TÍTULO: sync from title input
    const titleInput = document.querySelector('input[name="title[0][value]"]');
    if (titleInput) {
      const titleVal = titleInput.value.trim();
      const subjectCell = root.querySelector('.pop-header-subject-cell');
      if (subjectCell) {
        const labelNode = subjectCell.querySelector('.pop-field-label, strong');
        if (labelNode && titleVal) {
          while (labelNode.nextSibling) {
            labelNode.nextSibling.remove();
          }
          subjectCell.appendChild(document.createTextNode('\u00A0' + titleVal));
        }
      }
    }

    // 2. DATA DE EMISSÃO: sync from created date input or current date
    const dateInput = document.querySelector('input[name="created[0][value][date]"]');
    let dateVal = '';
    if (dateInput && dateInput.value) {
      const rawDate = dateInput.value.trim();
      const match = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (match) {
        dateVal = `${match[3]}/${match[2]}/${match[1]}`;
      } else {
        dateVal = rawDate;
      }
    }
    if (!dateVal) {
      const now = new Date();
      const d = String(now.getDate()).padStart(2, '0');
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const y = now.getFullYear();
      dateVal = `${d}/${m}/${y}`;
    }

    const metaCells = root.querySelectorAll('.pop-header-meta-cell');
    metaCells.forEach((cell) => {
      // DATA DE EMISSÃO
      if (/DATA\s+DE\s+EMISS[ÃA]O/i.test(cell.textContent)) {
        const labelNode = cell.querySelector('.pop-field-label, strong');
        if (labelNode && dateVal) {
          while (labelNode.nextSibling) {
            labelNode.nextSibling.remove();
          }
          cell.appendChild(document.createTextNode('\u00A0' + dateVal));
        }
      }

      // CÓDIGO
      if (/C[ÓO]DIGO/i.test(cell.textContent) && !/C[ÓO]D\.\s*POP/i.test(cell.textContent)) {
        const labelNode = cell.querySelector('.pop-field-label, strong');
        if (labelNode) {
          const currentText = cell.textContent.replace(/^.*?C[ÓO]DIGO:?\s*/i, '').trim();
          let codeVal = currentText;
          if (!codeVal || codeVal === '[CÓDIGO]' || codeVal === '') {
            const urlMatch = window.location.pathname.match(/\/node\/(\d+)/);
            const isIt = (root.classList && root.classList.contains('it-template')) ||
                         document.querySelector('form.node-it-form, form.node-it-edit-form') ||
                         document.body.classList.contains('page-node-type-it');
            const prefix = isIt ? 'IT-' : 'POP-DP-';
            if (urlMatch) {
              codeVal = prefix + String(urlMatch[1]).padStart(3, '0');
            }
          }
          if (codeVal && codeVal !== '[CÓDIGO]') {
            while (labelNode.nextSibling) {
              labelNode.nextSibling.remove();
            }
            cell.appendChild(document.createTextNode('\u00A0' + codeVal));
          }
        }
      }
    });
  }

  function syncSection7(root) {
    if (!root) return;

    // Locate Section 7 ("7. Documentos de Referência") header
    const boxHeaders = root.querySelectorAll('.pop-box-header');
    let sec7Header = null;
    boxHeaders.forEach((h) => {
      if (/Documentos de Refer[êe]ncia/i.test(h.textContent)) {
        sec7Header = h;
      }
    });
    if (!sec7Header) return;
    const contentBox = sec7Header.nextElementSibling;
    if (!contentBox || !contentBox.classList.contains('pop-box-content')) return;

    const items = [];
    const seenUrls = new Set();

    // 1. Collect ITs from autocomplete inputs
    const itInputs = document.querySelectorAll('input[name*="field_pop_link"], input[name*="field_its_relevantes"]');
    itInputs.forEach((input) => {
      const val = (input.value || '').trim();
      if (!val) return;
      const match = val.match(/^(.*?)\s*\((\d+)\)$/);
      let title = val;
      let url = '';
      if (match) {
        title = match[1].trim();
        url = '/node/' + match[2];
      }
      if (url && !seenUrls.has(url)) {
        seenUrls.add(url);
        const label = /^IT\b/i.test(title) ? title : 'IT - ' + title;
        items.push(`<li style="margin-bottom: 0.35rem;"><a href="${url}">${escapeHtml(label)}</a></li>`);
      }
    });

    // 2. Collect external links from link inputs
    const uriInputs = document.querySelectorAll('input[name*="field_links_externos"][name*="[uri]"]');
    uriInputs.forEach((uriInput) => {
      const uri = (uriInput.value || '').trim();
      if (!uri) return;
      const parent = uriInput.closest('tr, .form-item, fieldset') || uriInput.parentElement;
      const titleInput = parent ? parent.querySelector('input[name*="[title]"]') : null;
      const title = (titleInput && titleInput.value ? titleInput.value.trim() : '') || uri;
      if (!seenUrls.has(uri)) {
        seenUrls.add(uri);
        items.push(`<li style="margin-bottom: 0.35rem;"><a href="${escapeHtml(uri)}" target="_blank" rel="noopener noreferrer">${escapeHtml(title)}</a></li>`);
      }
    });

    // 3. Keep any existing links already present in Section 7
    const existingLinks = contentBox.querySelectorAll('a');
    existingLinks.forEach((a) => {
      const href = a.getAttribute('href');
      const text = a.textContent.trim();
      if (href && !seenUrls.has(href)) {
        seenUrls.add(href);
        const isExternal = href.startsWith('http');
        const targetAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        items.push(`<li style="margin-bottom: 0.35rem;"><a href="${escapeHtml(href)}"${targetAttr}>${escapeHtml(text)}</a></li>`);
      }
    });

    if (items.length > 0) {
      contentBox.innerHTML = `<ul style="margin: 0.35rem 0 0.5rem 1.5rem; padding: 0;">\n        ${items.join('\n        ')}\n      </ul>`;
    }
  }

  function syncItSection5(root) {
    if (!root) return;
    const isIt = (root.classList && root.classList.contains('it-template')) ||
                 document.querySelector('form.node-it-form, form.node-it-edit-form') ||
                 document.body.classList.contains('page-node-type-it');
    if (!isIt) return;

    const boxHeaders = root.querySelectorAll('.pop-box-header');
    let sec5Header = null;
    boxHeaders.forEach((h) => {
      if (/Anexos\s*\/\s*Ap[êe]ndices/i.test(h.textContent)) {
        sec5Header = h;
      }
    });
    if (!sec5Header) return;
    const contentBox = sec5Header.nextElementSibling;
    if (!contentBox || !contentBox.classList.contains('pop-box-content')) return;

    const items = [];
    const seenUrls = new Set();

    const uriInputs = document.querySelectorAll('input[name*="field_links_externos"][name*="[uri]"]');
    uriInputs.forEach((uriInput) => {
      const uri = (uriInput.value || '').trim();
      if (!uri) return;
      const parent = uriInput.closest('tr, .form-item, fieldset') || uriInput.parentElement;
      const titleInput = parent ? parent.querySelector('input[name*="[title]"]') : null;
      const title = (titleInput && titleInput.value ? titleInput.value.trim() : '') || uri;
      if (!seenUrls.has(uri)) {
        seenUrls.add(uri);
        items.push(`<li style="margin-bottom: 0.35rem;"><a href="${escapeHtml(uri)}" target="_blank" rel="noopener noreferrer">${escapeHtml(title)}</a></li>`);
      }
    });

    const existingLinks = contentBox.querySelectorAll('a');
    existingLinks.forEach((a) => {
      const href = a.getAttribute('href');
      const text = a.textContent.trim();
      if (href && !seenUrls.has(href)) {
        seenUrls.add(href);
        const isExternal = href.startsWith('http');
        const targetAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        items.push(`<li style="margin-bottom: 0.35rem;"><a href="${escapeHtml(href)}"${targetAttr}>${escapeHtml(text)}</a></li>`);
      }
    });

    if (items.length > 0) {
      contentBox.innerHTML = `<ul style="margin: 0.35rem 0 0.5rem 1.5rem; padding: 0;">\n        ${items.join('\n        ')}\n      </ul>`;
    }
  }

  function syncItHeader(root) {
    if (!root) return;
    const metaCells = root.querySelectorAll('.pop-header-meta-cell');
    let popRelCell = null;
    metaCells.forEach((c) => {
      if (/C[ÓO]D\.\s*POP\s*REL\./i.test(c.textContent)) {
        popRelCell = c;
      }
    });
    if (!popRelCell) return;

    const labelNode = popRelCell.querySelector('.pop-field-label, strong');
    if (!labelNode) return;

    const popInputs = document.querySelectorAll('input[name*="field_pop_link"]');
    const links = [];
    const seenUrls = new Set();
    popInputs.forEach((input) => {
      const val = (input.value || '').trim();
      if (!val) return;
      const match = val.match(/^(.*?)\s*\((\d+)\)$/);
      if (match) {
        const title = match[1].trim();
        const url = '/node/' + match[2];
        if (!seenUrls.has(url)) {
          seenUrls.add(url);
          links.push({ title, url });
        }
      }
    });

    // Remove any nodes after labelNode
    while (labelNode.nextSibling) {
      labelNode.nextSibling.remove();
    }

    if (links.length > 0) {
      const space = document.createTextNode('\u00A0');
      popRelCell.appendChild(space);
      links.forEach((l, idx) => {
        if (idx > 0) {
          popRelCell.appendChild(document.createTextNode(', '));
        }
        const a = document.createElement('a');
        a.setAttribute('href', l.url);
        a.textContent = l.title;
        popRelCell.appendChild(a);
      });
    } else {
      popRelCell.appendChild(document.createTextNode('\u00A0'));
    }
  }

  function triggerSync() {
    const editables = document.querySelectorAll('.ck-editor__editable, .pop-template');
    editables.forEach((ed) => {
      const approvalBoxes = ed.querySelectorAll('.pop-approval-box');
      approvalBoxes.forEach((box) => box.remove());
      syncHeader(ed);
      syncSection7(ed);
      syncItSection5(ed);
      syncItHeader(ed);
    });

    if (window.Drupal && Drupal.CKEditor5Instances) {
      Drupal.CKEditor5Instances.forEach((editor) => {
        try {
          if (editor && editor.ui && editor.ui.view && editor.ui.view.element) {
            const el = editor.ui.view.element;
            const approvalBoxes = el.querySelectorAll('.pop-approval-box');
            approvalBoxes.forEach((box) => box.remove());
            syncHeader(el);
            syncSection7(el);
            syncItSection5(el);
            syncItHeader(el);
          }
        } catch (e) {
          // Ignore
        }
      });
    }
  }

  function handleKeydown(e) {
    if (e.key !== 'Backspace' && e.key !== 'Delete') {
      return;
    }

    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;

    const range = sel.getRangeAt(0);

    if (e.key === 'Backspace') {
      if (sel.isCollapsed) {
        const container = range.startContainer;
        const offset = range.startOffset;

        if (container.nodeType === Node.TEXT_NODE) {
          const prev = container.previousSibling;
          if (prev && isProtectedElement(prev)) {
            if (offset === 0) {
              e.preventDefault();
              e.stopPropagation();
              return;
            }
          }
        } else if (container.nodeType === Node.ELEMENT_NODE) {
          if (offset > 0) {
            const childBefore = container.childNodes[offset - 1];
            if (childBefore && isProtectedElement(childBefore)) {
              e.preventDefault();
              e.stopPropagation();
              return;
            }
          }
        }
      } else {
        if (
          isProtectedElement(range.startContainer) ||
          isProtectedElement(range.startContainer.parentElement) ||
          (range.cloneContents && range.cloneContents().querySelector && range.cloneContents().querySelector('.pop-field-label, [contenteditable="false"]'))
        ) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    } else if (e.key === 'Delete') {
      if (sel.isCollapsed) {
        const container = range.startContainer;
        const offset = range.startOffset;

        if (container.nodeType === Node.TEXT_NODE) {
          if (offset === container.textContent.length) {
            const next = container.nextSibling;
            if (next && isProtectedElement(next)) {
              e.preventDefault();
              e.stopPropagation();
              return;
            }
          }
        } else if (container.nodeType === Node.ELEMENT_NODE) {
          const childAfter = container.childNodes[offset];
          if (childAfter && isProtectedElement(childAfter)) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
        }
      }
    }
  }

  function handleClick(e) {
    const target = e.target;
    const label = target.closest && target.closest('.pop-field-label');
    if (!label) return;

    e.preventDefault();
    e.stopPropagation();

    let next = label.nextSibling;
    if (!next) {
      next = document.createTextNode(' ');
      label.parentNode.appendChild(next);
    }

    const range = document.createRange();
    const sel = window.getSelection();

    if (next.nodeType === Node.TEXT_NODE) {
      const targetOffset = next.textContent.startsWith(' ') || next.textContent.startsWith('\u00A0') ? 1 : 0;
      range.setStart(next, Math.min(targetOffset, next.textContent.length));
    } else {
      range.setStartAfter(label);
    }
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  Drupal.behaviors.alepesihabPopTemplate = {
    attach: function (context) {
      if (!window._alepesihabPopKeydownAttached) {
        document.addEventListener('keydown', handleKeydown, true);
        document.addEventListener('click', handleClick, true);
        window._alepesihabPopKeydownAttached = true;
      }

      // Initial protect on context
      protectElements(context);

      // Protect inside CKEditor 5 instances
      const editors = context.querySelectorAll ? context.querySelectorAll('.ck-editor__editable') : [];
      editors.forEach((ed) => {
        protectElements(ed);
        syncHeader(ed);
        syncSection7(ed);
        syncItSection5(ed);
        syncItHeader(ed);
      });

      // Listen to changes in form fields (Title, Date, references, links)
      if (!window._alepesihabSection7ListenersAttached) {
        const formSelectors = 'input[name="title[0][value]"], input[name*="created"], input[name*="field_pop_link"], input[name*="field_its_relevantes"], input[name*="field_links_externos"]';
        document.addEventListener('change', (e) => {
          if (e.target.matches && e.target.matches(formSelectors)) {
            triggerSync();
          }
        }, true);
        document.addEventListener('input', (e) => {
          if (e.target.matches && e.target.matches(formSelectors)) {
            triggerSync();
          }
        }, true);

        // Also sync on form submission
        document.addEventListener('submit', () => {
          triggerSync();
        }, true);

        window._alepesihabSection7ListenersAttached = true;
      }

      // Observe dynamic insertions in CKEditor
      if (!window._alepesihabPopObserverAttached) {
        const observer = new MutationObserver((mutations) => {
          mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
              if (node.nodeType === Node.ELEMENT_NODE) {
                if (node.classList && node.classList.contains('ck-editor__editable')) {
                  protectElements(node);
                  syncHeader(node);
                  syncSection7(node);
                  syncItSection5(node);
                  syncItHeader(node);
                } else if (node.querySelector) {
                  const editable = node.querySelector('.ck-editor__editable');
                  if (editable) {
                    protectElements(editable);
                    syncHeader(editable);
                    syncSection7(editable);
                    syncItSection5(editable);
                    syncItHeader(editable);
                  }
                  if (node.querySelector('.pop-template')) {
                    protectElements(node);
                    syncHeader(node);
                    syncSection7(node);
                    syncItSection5(node);
                    syncItHeader(node);
                  }
                }
              }
            });
          });
        });

        observer.observe(document.body, { childList: true, subtree: true });
        window._alepesihabPopObserverAttached = true;
      }

      // Hook into Drupal CKEditor5 instances if available
      if (window.Drupal && Drupal.CKEditor5Instances) {
        Drupal.CKEditor5Instances.forEach((editor) => {
          try {
            if (editor && editor.ui && editor.ui.view && editor.ui.view.element) {
              const el = editor.ui.view.element;
              protectElements(el);
              syncHeader(el);
              syncSection7(el);
              syncItSection5(el);
              syncItHeader(el);
            }
          } catch (err) {
            // Ignore
          }
        });
      }
    },
  };
})(Drupal);
