#pragma once

// Plain C++ (no Arduino) so test/weigh_in_test.cpp can run on a computer.
#include <cstddef>
#include <cstdint>

/** The scale repeats its result frames. Lets each result through once per weigh-in. */
class WeighIn {
 public:
  /** A new connection is a new weigh-in. */
  void reset() {
    grams_ = 0;
    ohm_ = 0;
  }

  /** A live weight far from the last result means someone stepped off or on again. */
  void onMeasuring(uint32_t grams) {
    const uint32_t change = grams > grams_ ? grams - grams_ : grams_ - grams;
    if (change >= 500) reset();
  }

  bool isNewWeight(uint32_t grams) {
    if (grams == grams_) return false;
    grams_ = grams;
    ohm_ = 0;
    return true;
  }

  bool isNewImpedance(uint16_t ohm) {
    if (ohm == ohm_) return false;
    ohm_ = ohm;
    return true;
  }

 private:
  uint32_t grams_ = 0;
  uint16_t ohm_ = 0;
};

/** Holds up to N items until they are sent. When full, the oldest gives way. */
template <typename T, size_t N>
class Outbox {
 public:
  void push(const T &item) {
    if (count_ == N) pop();
    items_[(first_ + count_) % N] = item;
    ++count_;
  }

  bool empty() const { return count_ == 0; }
  size_t size() const { return count_; }

  /** Send oldest first; keep an item, and everything after it, when send returns false. */
  template <typename Send>
  void flush(Send send) {
    while (count_ > 0 && send(items_[first_])) pop();
  }

 private:
  void pop() {
    first_ = (first_ + 1) % N;
    --count_;
  }

  T items_[N] = {};
  size_t first_ = 0;
  size_t count_ = 0;
};
