import React, { FC, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '@/i18n';
import cx from 'classnames';

import { SettingsMenu } from '../SettingsMenu';

import { CSSTopPanelHeight } from '@/const/css-consts';
import { useStore } from '@/store';
import { ActionTypes } from '@/store/types';

import { CogIcon } from '@/components/Icons/CogIcon';
import { QueueListIcon } from '@/components/Icons/QueueListIcon';

import './index.scss';
import { steps } from './const';

type RoundProgressProps = unknown;

export const RoundProgress: FC<RoundProgressProps> = () => {
  const { t } = useI18n();
  const divRef = useRef<HTMLDivElement>(null);
  const settingsButtonRef = useRef<HTMLButtonElement>(null);
  const [settingsIsVisible, setSettingsIsVisible] = useState<boolean>(true);
  const { state, dispatch } = useStore();
  const { players, activePlayer } = state.gameState;

  useLayoutEffect(() => {
    const updateTopPanelHeight = () => {
      if (divRef.current) {
        document.documentElement.style.setProperty(
          CSSTopPanelHeight, `${divRef.current.offsetHeight}px`
        );
      }
    };
    updateTopPanelHeight();
    window.addEventListener('resize', updateTopPanelHeight);
    return () => window.removeEventListener('resize', updateTopPanelHeight);
  }, []);

  const handleSettingsClick = (isVisible: boolean) => {
    setSettingsIsVisible(isVisible);
  };

  const handleLogClick = useCallback(() => {
    dispatch({
      type: ActionTypes.SET_GAMELOG_VISIBILITY,
      payload: !state.gameLogIsOpen
    });
  }, [dispatch, state]);

  return(
    <div className="round-progress" ref={divRef}>
      <span className='round-progress__tool-wrapper'>
        <button
          className="round-progress__tool-btn"
          onClick={handleLogClick}
          title={t('log.titleShort')}
        >
          <QueueListIcon className={cx(
            "round-progress__tool-icon",
            { 'round-progress__tool-icon--is-active': state.gameLogIsOpen }
          )}
          />
        </button>
      </span>
      <div className="round-progress__current-player" title={activePlayer}>
        {t('round.activePlayer')}
        <span
          className="round-progress__player-name"
          style={{ color: players && activePlayer && players[activePlayer].color }}
        >{activePlayer || '–'}</span>
      </div>
      <div className="round-progress__steps-list">
        {
          steps.map((step) => {
            return (
              <span
                className={cx(
                  "round-progress__step", 
                  { "round-progress__step--is-active": state.gameState.phase === step.phase }
                )}
                key={step.phase}
              >{t(`phases.${step.phase}`)}</span>
            );
          })
        }
      </div>
      <button
        className="round-progress__tool-btn"
        ref={settingsButtonRef}
        onClick={() => handleSettingsClick(true)}
        title={t('settings.title')}
      >
        <CogIcon className="round-progress__tool-icon round-progress__tool-icon--animation" />
      </button>
      <SettingsMenu
        isVisible={settingsIsVisible}
        onClose={() => handleSettingsClick(false)}
        returnFocusRef={settingsButtonRef}
      />
    </div>
  );
};
