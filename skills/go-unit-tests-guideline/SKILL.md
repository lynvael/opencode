---
name: go-unit-tests-guideline
description: Golang unit-tests best practises
---


# Unit-тесты на Go

Гайдлайн для быстрых и независимых unit-тестов на `testing` с `testify/assert`, `testify/require` и table-driven tests.

## Используй таблицу для одинаковой тестовой логики

Объединяй тесты в table-driven test, когда меняются только входы и ожидаемые
результаты. Таблица убирает дублирование и показывает набор сценариев целиком.

### Bad

```go
func TestSplitHostPort(t *testing.T) {
	host, port, err := net.SplitHostPort("127.0.0.1:8080")
	require.NoError(t, err)
	assert.Equal(t, "127.0.0.1", host)
	assert.Equal(t, "8080", port)

	host, port, err = net.SplitHostPort("example.com:https")
	require.NoError(t, err)
	assert.Equal(t, "example.com", host)
	assert.Equal(t, "https", port)
}
```

### Good

```go
func TestSplitHostPort(t *testing.T) {
	tests := []struct {
		name     string
		give     string
		wantHost string
		wantPort string
	}{
		{
			name:     "ipv4_address",
			give:     "127.0.0.1:8080",
			wantHost: "127.0.0.1",
			wantPort: "8080",
		},
		{
			name:     "service_name",
			give:     "example.com:https",
			wantHost: "example.com",
			wantPort: "https",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			host, port, err := net.SplitHostPort(tt.give)
			require.NoError(t, err)

			assert.Equal(t, tt.wantHost, host)
			assert.Equal(t, tt.wantPort, port)
		})
	}
}
```

Предпочитай принятые в проекте `tests` для таблицы, `tt` для строки, `give` для
входов и `want` для ожиданий. Равно понятные предметные имена допустимы.

## Давай каждому test case стабильное имя

Добавляй поле `name` в каждую строку таблицы и передавай его в `t.Run`. Имя по условию
сценария остается понятным при изменении входа и позволяет запустить case через
`go test -run`.

Используй короткое имя по проверяемому условию: `empty_host`, `unknown_currency`,
`rounds_half_up`. Не используй индекс строки, динамический input или общие имена
`success` и `error`. Избегай `/`: этот символ разделяет уровни фильтра `-run`.

## Разделяй таблицу, если сценарии требуют разной логики

Все строки таблицы должны проходить через один setup и один набор проверок. Условные
mock expectations и несколько веток превращают тест в программу, которую трудно
проверить.

### Bad

```go
for _, tt := range tests {
	t.Run(tt.name, func(t *testing.T) {
		if tt.shouldCallX {
			xMock.On("Call").Return(tt.giveX, nil).Once()
		}
		if tt.shouldCallY {
			yMock.On("Call").Return(tt.giveY, nil).Once()
		}

		got, err := DoThing(tt.give, xMock, yMock)
		if tt.wantErr != "" {
			require.EqualError(t, err, tt.wantErr)
			return
		}
		assert.Equal(t, tt.want, got)
	})
}
```

### Good

```go
func TestDoThing_CallsX(t *testing.T) {
	xMock := new(XMock)
	xMock.On("Call").Return("response", nil).Once()
	yMock := new(YMock)

	got, err := DoThing("inputX", xMock, yMock)

	require.NoError(t, err)
	assert.Equal(t, "want", got)
	xMock.AssertExpectations(t)
	yMock.AssertExpectations(t)
}

func TestDoThing_ReturnsYError(t *testing.T) {
	xMock := new(XMock)
	yMock := new(YMock)
	yMock.On("Call").Return("", errY).Once()

	_, err := DoThing("inputY", xMock, yMock)

	assert.ErrorIs(t, err, errY)
	xMock.AssertExpectations(t)
	yMock.AssertExpectations(t)
}
```

> **Exception:** Одна короткая ветка `shouldErr` допустима, если setup и остальные проверки одинаковы для всех строк.

## Используй `require` только для блокирующих проверок

Применяй `require`, если после ошибки продолжать сценарий нельзя. Остальные свойства
проверяй через `assert`, чтобы один запуск показал все независимые расхождения.

### Bad

```go
got, err := service.Get(id)
assert.NoError(t, err)
assert.Equal(t, want.Name, got.Name) // Может panic, если got == nil.
require.Equal(t, want.Status, got.Status)
```

### Good

```go
got, err := service.Get(id)
require.NoError(t, err)
require.NotNil(t, got)

assert.Equal(t, want.Name, got.Name)
assert.Equal(t, want.Status, got.Status)
```

`require` вызывает `FailNow`; не вызывай его из goroutine, созданной тестом.
Передай результат в goroutine теста и проверяй там.

## Выбирай assertion по контракту

Используй специализированный assertion: он точнее выражает ожидание и дает полезную
диагностику. В assertions с параметрами expected и actual передавай expected первым.

### Bad

```go
assert.True(t, got == want)
assert.Nil(t, err)
assert.Equal(t, got, want)
```

### Good

```go
assert.Equal(t, want, got)
assert.NoError(t, err)
assert.Len(t, gotItems, 3)
assert.InDelta(t, wantRate, gotRate, 0.001)
```

Используй `ElementsMatch` только тогда, когда порядок не входит в контракт. Порядок
expected/actual в assertions с такими параметрами и выбор assertions проверяй через
`testifylint`. Для остальных assertions следуй их сигнатуре.

## Проверяй ошибку на уровне контракта

Используй `ErrorIs` для sentinel errors и `ErrorAs` для типизированных ошибок.
Сравнение текста делает тест зависимым от формулировки и мешает добавлять контекст
через wrapping.

### Bad

```go
_, err := repository.Get(id)
require.EqualError(t, err, "user not found")
```

### Good

```go
_, err := repository.Get(id)
assert.ErrorIs(t, err, ErrNotFound)
```

> **Exception:** Используй `EqualError`, если полный текст ошибки является частью
> публичного контракта.

## Изолируй время, состояние и ресурсы

Тест не должен зависеть от часов, порядка запуска или общего process state. Такая
зависимость делает результат невоспроизводимым и создает flaky-тесты.

- Передавай время через clock-функцию или интерфейс.
- Синхронизируй goroutine каналами, `WaitGroup` или context; не используй
  `time.Sleep`.
- Используй `t.TempDir()`, `t.Setenv()` и `t.Cleanup()` вместо общих ресурсов и
  ручного cleanup.
- Не разделяй изменяемые fixtures между subtests.
- В helper, который принимает `*testing.T` и сообщает failure, вызывай `t.Helper()`;
  не скрывай в helper существенную логику сценария.

## Проверяй тесты стандартными инструментами

Запускай тесты, race detector и статический анализ перед merge. Инструменты надежнее
ревью проверяют гонки и типичные ошибки Testify.

```bash
go test ./...
go test -race -shuffle=on ./...
go vet ./...
testifylint ./...
```

## Источники

- [Uber Go Style Guide — Test Tables](https://github.com/uber-go/guide/blob/master/style.md#test-tables) —
  основной pattern и адаптированные примеры Bad/Good.
- [Google Go Style — Test structure](https://google.github.io/styleguide/go/decisions#test-structure).
- [Go Wiki — TableDrivenTests](https://go.dev/wiki/TableDrivenTests).
- [Go package `testing`](https://pkg.go.dev/testing).
- [Testify](https://github.com/stretchr/testify) и
  [testifylint](https://github.com/Antonboom/testifylint).
